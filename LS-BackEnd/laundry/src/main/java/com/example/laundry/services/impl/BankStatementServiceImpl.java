package com.example.laundry.services.impl;

import com.example.laundry.client.CassoOpenPlatformClient;
import com.example.laundry.dto.BankStatementDTOs;
import com.example.laundry.dto.BankSyncRequest;
import com.example.laundry.exceptions.CassoApiException;
import com.example.laundry.models.order.PaymentStatus;
import com.example.laundry.models.payment.BankConnectionState;
import com.example.laundry.models.payment.BankSyncRun;
import com.example.laundry.models.payment.BankTransaction;
import com.example.laundry.repository.BankConnectionStateRepository;
import com.example.laundry.repository.BankSyncRunRepository;
import com.example.laundry.repository.BankTransactionRepository;
import com.example.laundry.repository.OrderRepository;
import com.example.laundry.services.BankStatementService;
import com.example.laundry.services.PaymentService;
import com.example.laundry.utils.ApiResponse;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.*;
import java.util.*;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.CompletionException;
import java.util.concurrent.ConcurrentHashMap;
import java.util.function.Function;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class BankStatementServiceImpl implements BankStatementService {

    private static final ZoneId VN_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final long COOLDOWN_MS = 60_000L;
    private static final Set<String> PENDING_ERROR_CODES = Set.of(
            "IDENTITY_REQUIRED",
            "IDENTITY_CHECK_PENDING"
    );
    private static final Set<String> GLOBAL_ABORT_ERROR_CODES = Set.of(
            "MISSING_ENV",
            "UNAUTHORIZED",
            "INVALID_CREDENTIALS",
            "INSUFFICIENT_SCOPE",
            "PERMISSION_DENIED",
            "QUOTA_EXCEEDED",
            "LOOKBACK_EXCEEDED"
    );

    private final CassoOpenPlatformClient cassoClient;
    private final BankTransactionRepository bankTransactionRepository;
    private final BankConnectionStateRepository bankConnectionStateRepository;
    private final BankSyncRunRepository bankSyncRunRepository;
    private final OrderRepository orderRepository;
    private final PaymentService paymentService;
    private final TransactionTemplate transactionTemplate;
    private final ObjectMapper objectMapper = new ObjectMapper();

    private final ConcurrentHashMap<String, CompletableFuture<BankStatementDTOs.SyncItemResult>> inFlightSyncs =
            new ConcurrentHashMap<>();

    @Override
    public BankStatementDTOs.QueryResponse queryStatements(
            String accountId,
            String fromDate,
            String toDate,
            String accountNumber
    ) {
        CassoOpenPlatformClient.ParsedAccountConfig parsedConfig = cassoClient.parseConfiguredAccounts();
        List<CassoOpenPlatformClient.ConfiguredAccount> configuredAccounts = parsedConfig.accounts();
        List<CassoOpenPlatformClient.ConfiguredConnection> configuredConnections = parsedConfig.connections();

        LocalDate todayVn = LocalDate.now(VN_ZONE);
        LocalDate resolvedFrom = parseDateOrDefault(fromDate, todayVn.minusDays(29));
        LocalDate resolvedTo = parseDateOrDefault(toDate, todayVn);
        if (resolvedFrom.isAfter(resolvedTo)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Từ ngày không được lớn hơn Đến ngày");
        }
        String fromStr = resolvedFrom.toString();
        String toStr = resolvedTo.toString();

        Map<String, BankConnectionState> stateMap = bankConnectionStateRepository.findAll().stream()
                .collect(Collectors.toMap(BankConnectionState::getAccountId, Function.identity()));

        List<String> allConnectionIds = configuredConnections.stream()
                .map(CassoOpenPlatformClient.ConfiguredConnection::accountId)
                .toList();

        List<BankTransaction> allStoredForConfigured = allConnectionIds.isEmpty()
                ? List.of()
                : bankTransactionRepository.findByAccountIdIn(allConnectionIds);

        Map<String, BankSyncRun> latestRunByConnection = new HashMap<>();
        if (!allConnectionIds.isEmpty()) {
            for (BankSyncRun run : bankSyncRunRepository.findByAccountIdInOrderByCreatedAtEpochMsDescIdDesc(allConnectionIds)) {
                latestRunByConnection.putIfAbsent(run.getAccountId(), run);
            }
        }

        Map<String, List<String>> siblingNumbersMap = configuredConnections.stream()
                .collect(Collectors.toMap(
                        CassoOpenPlatformClient.ConfiguredConnection::accountId,
                        CassoOpenPlatformClient.ConfiguredConnection::accountNumbers
                ));

        List<BankStatementDTOs.StatementAccountItem> allAccountItems = configuredAccounts.stream()
                .map(acc -> buildStatementAccountItem(
                        acc,
                        siblingNumbersMap.getOrDefault(acc.accountId(), List.of()),
                        stateMap.get(acc.accountId()),
                        latestRunByConnection.get(acc.accountId()),
                        allStoredForConfigured
                ))
                .toList();

        String normalizedAccountId = accountId != null ? accountId.trim() : "";
        String normalizedAccountNumber = accountNumber != null ? accountNumber.trim() : "";

        boolean selectAll = "all".equalsIgnoreCase(normalizedAccountId);
        List<String> targetConnectionIds;
        String filterAccountNumber = null;

        if (configuredAccounts.isEmpty()) {
            targetConnectionIds = List.of();
        } else if (selectAll) {
            targetConnectionIds = allConnectionIds;
            if (!normalizedAccountNumber.isEmpty()) {
                filterAccountNumber = normalizedAccountNumber;
            }
        } else {
            CassoOpenPlatformClient.ConfiguredAccount matched = resolveSelectedAccount(
                    configuredAccounts, normalizedAccountId, normalizedAccountNumber);
            if (matched == null) {
                matched = configuredAccounts.get(0);
            }
            targetConnectionIds = List.of(matched.accountId());
            if (!matched.accountNumber().isEmpty()) {
                filterAccountNumber = matched.accountNumber();
            } else if (!normalizedAccountNumber.isEmpty()) {
                filterAccountNumber = normalizedAccountNumber;
            }
        }

        List<BankTransaction> storedSelectionTx;
        List<BankTransaction> rangeSelectionTx;
        if (targetConnectionIds.isEmpty()) {
            storedSelectionTx = List.of();
            rangeSelectionTx = List.of();
        } else if (filterAccountNumber != null && !filterAccountNumber.isEmpty()) {
            String targetNum = filterAccountNumber;
            storedSelectionTx = allStoredForConfigured.stream()
                    .filter(tx -> targetConnectionIds.contains(tx.getAccountId())
                            && targetNum.equals(tx.getAccountNumber()))
                    .sorted(BANK_TX_DESC_COMPARATOR)
                    .toList();
            rangeSelectionTx = bankTransactionRepository
                    .findByAccountIdInAndAccountNumberAndTransactionDateBetween(
                            targetConnectionIds, targetNum, fromStr, toStr)
                    .stream()
                    .sorted(BANK_TX_DESC_COMPARATOR)
                    .toList();
        } else {
            Set<String> targetSet = new HashSet<>(targetConnectionIds);
            storedSelectionTx = allStoredForConfigured.stream()
                    .filter(tx -> targetSet.contains(tx.getAccountId()))
                    .sorted(BANK_TX_DESC_COMPARATOR)
                    .toList();
            rangeSelectionTx = bankTransactionRepository
                    .findByAccountIdInAndTransactionDateBetween(targetConnectionIds, fromStr, toStr)
                    .stream()
                    .sorted(BANK_TX_DESC_COMPARATOR)
                    .toList();
        }

        final String finalFilterNum = filterAccountNumber;
        final Set<String> targetConnSet = new HashSet<>(targetConnectionIds);
        List<BankStatementDTOs.StatementAccountItem> matchedAccountItems = allAccountItems.stream()
                .filter(item -> targetConnSet.contains(item.getAccountId()))
                .filter(item -> finalFilterNum == null || finalFilterNum.equals(item.getAccountNumber()))
                .toList();

        boolean singleAccountNumberView = !selectAll && finalFilterNum != null && !finalFilterNum.isEmpty();
        BankStatementDTOs.StatementSummary summary = buildSummary(rangeSelectionTx, singleAccountNumberView);

        BankStatementDTOs.LastSyncInfo lastSync = targetConnectionIds.stream()
                .map(latestRunByConnection::get)
                .filter(Objects::nonNull)
                .max(Comparator.comparingLong(BankSyncRun::getCreatedAtEpochMs)
                        .thenComparingLong(BankSyncRun::getId))
                .map(run -> BankStatementDTOs.LastSyncInfo.builder()
                        .fromDate(run.getFromDate())
                        .toDate(run.getToDate())
                        .createdAt(run.getCreatedAt())
                        .build())
                .orElse(null);

        BankStatementDTOs.StoredStats storedStats = computeStoredStats(storedSelectionTx);

        long nowMs = System.currentTimeMillis();
        long retryAfterSeconds = targetConnectionIds.stream()
                .mapToLong(id -> computeRetryAfterSeconds(id, latestRunByConnection.get(id), stateMap.get(id), nowMs))
                .max()
                .orElse(0L);

        List<BankStatementDTOs.TransactionItem> txItems = rangeSelectionTx.stream()
                .map(this::toTransactionItem)
                .toList();

        return BankStatementDTOs.QueryResponse.builder()
                .transactions(txItems)
                .accounts(matchedAccountItems)
                .allConfiguredAccounts(allAccountItems)
                .summary(summary)
                .lastSync(lastSync)
                .stored(storedStats)
                .retryAfterSeconds(retryAfterSeconds)
                .totalConnections(configuredConnections.size())
                .configWarning(parsedConfig.configWarning())
                .build();
    }

    @Override
    public BankStatementDTOs.SyncResponse syncStatements(BankStatementDTOs.SyncRequest request) {
        if (request == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Thiếu thông tin đồng bộ");
        }
        String reqAccountId = request.getAccountId() != null ? request.getAccountId().trim() : "";
        if (reqAccountId.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Thiếu accountId cần đồng bộ");
        }

        LocalDate[] validatedRange = validateSyncDateRange(request.getFromDate(), request.getToDate());
        String fromStr = validatedRange[0].toString();
        String toStr = validatedRange[1].toString();

        List<CassoOpenPlatformClient.ConfiguredConnection> connections = cassoClient.connections();
        if (connections.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Chưa cấu hình tài khoản ngân hàng trong CASSO_ACCOUNTS / CASSO_ACCOUNTS_ID.");
        }

        List<CassoOpenPlatformClient.ConfiguredConnection> targetConnections;
        if ("all".equalsIgnoreCase(reqAccountId)) {
            targetConnections = connections;
        } else {
            CassoOpenPlatformClient.ConfiguredConnection matched = connections.stream()
                    .filter(c -> c.accountId().equals(reqAccountId))
                    .findFirst()
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,
                            "accountId không nằm trong danh sách kết nối đã cấu hình."));
            targetConnections = List.of(matched);
        }

        List<BankStatementDTOs.SyncItemResult> results = new ArrayList<>();
        int totalFetched = 0;
        int totalInserted = 0;
        int totalSkipped = 0;
        List<Long> allSettledOrderIds = new ArrayList<>();

        Map<String, CassoOpenPlatformClient.ClaimItemResult> preClaimedFailures = new HashMap<>();
        if (targetConnections.size() > 1) {
            long preNowMs = System.currentTimeMillis();
            List<String> eligibleIds = targetConnections.stream()
                    .map(CassoOpenPlatformClient.ConfiguredConnection::accountId)
                    .filter(id -> computeRetryAfterSeconds(
                            id,
                            bankSyncRunRepository.findTopByAccountIdOrderByCreatedAtEpochMsDescIdDesc(id).orElse(null),
                            bankConnectionStateRepository.findById(id).orElse(null),
                            preNowMs) == 0L)
                    .toList();
            if (!eligibleIds.isEmpty()) {
                Map<String, CassoOpenPlatformClient.ClaimItemResult> claimed = cassoClient.claimConnectionTokens(eligibleIds);
                for (Map.Entry<String, CassoOpenPlatformClient.ClaimItemResult> entry : claimed.entrySet()) {
                    if (!entry.getValue().ok()) {
                        preClaimedFailures.put(entry.getKey(), entry.getValue());
                        saveConnectionStateError(entry.getKey(), entry.getValue().errorCode(), entry.getValue().errorMessage());
                    }
                }
            }
        }

        for (CassoOpenPlatformClient.ConfiguredConnection conn : targetConnections) {
            CassoOpenPlatformClient.ClaimItemResult claimErr = preClaimedFailures.get(conn.accountId());
            if (claimErr != null) {
                results.add(BankStatementDTOs.SyncItemResult.builder()
                        .accountId(conn.accountId())
                        .ok(false)
                        .fromDate(fromStr)
                        .toDate(toStr)
                        .errorCode(claimErr.errorCode())
                        .message(claimErr.errorMessage())
                        .build());
                continue;
            }
            BankStatementDTOs.SyncItemResult itemResult = syncSingleConnectionCoalesced(conn, fromStr, toStr);
            results.add(itemResult);
            if (itemResult.isOk()) {
                totalFetched += itemResult.getFetched();
                totalInserted += itemResult.getInserted();
                totalSkipped += itemResult.getSkipped();
                if (itemResult.getSettledOrderIds() != null) {
                    for (Long oid : itemResult.getSettledOrderIds()) {
                        if (!allSettledOrderIds.contains(oid)) {
                            allSettledOrderIds.add(oid);
                        }
                    }
                }
            }
        }

        return BankStatementDTOs.SyncResponse.builder()
                .results(results)
                .totalFetched(totalFetched)
                .totalInserted(totalInserted)
                .totalSkipped(totalSkipped)
                .totalSettledOrders(allSettledOrderIds.size())
                .settledOrderIds(allSettledOrderIds)
                .build();
    }

    @Override
    public ApiResponse<BankSyncRequest.BankSyncResultDTO> syncRecentIntoOrdersForPaymentConsole() {
        List<CassoOpenPlatformClient.ConfiguredConnection> connections = cassoClient.connections();
        if (connections.isEmpty()) {
            return new ApiResponse<>("Chưa cấu hình CASSO_ACCOUNTS / CASSO_ACCOUNTS_ID trong .env",
                    new BankSyncRequest.BankSyncResultDTO("UNCONFIGURED", 0, 0, List.of(),
                            "Chưa cấu hình tài khoản ngân hàng Casso Open Platform"));
        }

        LocalDate todayVn = LocalDate.now(VN_ZONE);
        LocalDate fromDate = todayVn.minusDays(6);

        try {
            BankStatementDTOs.SyncResponse syncResponse = syncStatements(
                    new BankStatementDTOs.SyncRequest("all", fromDate.toString(), todayVn.toString()));

            long rateLimitWait = syncResponse.getResults().stream()
                    .filter(r -> !r.isOk() && "RATE_LIMIT".equalsIgnoreCase(r.getErrorCode()) && r.getRetryAfterSeconds() != null)
                    .mapToLong(BankStatementDTOs.SyncItemResult::getRetryAfterSeconds)
                    .max()
                    .orElse(0L);

            if (rateLimitWait > 0 && syncResponse.getResults().stream().noneMatch(BankStatementDTOs.SyncItemResult::isOk)) {
                String msg = "Kết nối này vừa được gọi, vui lòng thử lại sau " + rateLimitWait + " giây.";
                return new ApiResponse<>(msg, new BankSyncRequest.BankSyncResultDTO(
                        "RATE_LIMIT", 0, 0, List.of(), msg));
            }

            List<String> failedMessages = syncResponse.getResults().stream()
                    .filter(r -> !r.isOk() && r.getMessage() != null)
                    .map(BankStatementDTOs.SyncItemResult::getMessage)
                    .toList();

            if (!failedMessages.isEmpty() && syncResponse.getResults().stream().noneMatch(BankStatementDTOs.SyncItemResult::isOk)) {
                String combinedErr = String.join("; ", failedMessages);
                return new ApiResponse<>(combinedErr, new BankSyncRequest.BankSyncResultDTO(
                        "ERROR", 0, 0, List.of(), combinedErr));
            }

            String summaryMsg = syncResponse.getTotalSettledOrders() > 0
                    ? "Đã kéo " + syncResponse.getTotalFetched() + " giao dịch (" + syncResponse.getTotalInserted()
                    + " mới) và đối soát " + syncResponse.getTotalSettledOrders() + " đơn hàng"
                    : "Đã kéo " + syncResponse.getTotalFetched() + " giao dịch (" + syncResponse.getTotalInserted()
                    + " mới, bỏ qua " + syncResponse.getTotalSkipped() + " đã có), chưa có đơn mới khớp tự động";

            return new ApiResponse<>(summaryMsg, new BankSyncRequest.BankSyncResultDTO(
                    "CASSO_OPEN_V3",
                    syncResponse.getTotalFetched(),
                    syncResponse.getTotalSettledOrders(),
                    syncResponse.getSettledOrderIds(),
                    summaryMsg
            ));
        } catch (CassoApiException ex) {
            return new ApiResponse<>(ex.getMessage(),
                    new BankSyncRequest.BankSyncResultDTO("ERROR", 0, 0, List.of(), ex.getMessage()));
        }
    }

    @Override
    public void pollPendingOrdersWithTransactionsV3() {
        if (!cassoClient.hasTransactionsCredentials()) {
            log.debug("Skipping Casso Transactions V3 auto-poll (missing credentials or accounts)");
            return;
        }
        if (orderRepository.findByPaymentStatus(PaymentStatus.PENDING).isEmpty()) {
            log.debug("Skipping Casso Transactions V3 auto-poll (no pending orders)");
            return;
        }

        LocalDate todayVn = LocalDate.now(VN_ZONE);
        LocalDate fromDate = todayVn.minusDays(2);
        try {
            BankStatementDTOs.SyncResponse syncResponse = syncStatements(
                    new BankStatementDTOs.SyncRequest("all", fromDate.toString(), todayVn.toString()));
            if (syncResponse.getTotalSettledOrders() > 0) {
                log.info("Casso Transactions V3 auto-settled {} pending order(s): {}",
                        syncResponse.getTotalSettledOrders(), syncResponse.getSettledOrderIds());
            } else {
                for (BankStatementDTOs.SyncItemResult item : syncResponse.getResults()) {
                    if (!item.isOk() && !"RATE_LIMIT".equalsIgnoreCase(item.getErrorCode())) {
                        log.warn("Casso Transactions V3 auto-poll failed for {}: {} - {}",
                                item.getAccountId(), item.getErrorCode(), item.getMessage());
                    }
                }
            }
        } catch (CassoApiException ex) {
            log.warn("Casso Transactions V3 auto-poll error ({}): {}", ex.getErrorCode(), ex.getMessage());
        } catch (Exception ex) {
            log.warn("Casso Transactions V3 auto-poll unexpected error: {}", ex.getMessage());
        }
    }

    private BankStatementDTOs.SyncItemResult syncSingleConnectionCoalesced(
            CassoOpenPlatformClient.ConfiguredConnection conn,
            String fromStr,
            String toStr
    ) {
        String acctId = conn.accountId();
        CompletableFuture<BankStatementDTOs.SyncItemResult> newFuture = new CompletableFuture<>();
        CompletableFuture<BankStatementDTOs.SyncItemResult> existing = inFlightSyncs.putIfAbsent(acctId, newFuture);
        if (existing != null) {
            try {
                return existing.join();
            } catch (CompletionException ex) {
                Throwable cause = ex.getCause();
                if (cause instanceof RuntimeException re) {
                    throw re;
                }
                throw new RuntimeException(cause);
            }
        }

        try {
            BankStatementDTOs.SyncItemResult result = executeSingleConnectionSync(conn, fromStr, toStr);
            newFuture.complete(result);
            return result;
        } catch (Throwable ex) {
            newFuture.completeExceptionally(ex);
            if (ex instanceof RuntimeException re) {
                throw re;
            }
            throw new RuntimeException(ex);
        } finally {
            inFlightSyncs.remove(acctId, newFuture);
        }
    }

    private BankStatementDTOs.SyncItemResult executeSingleConnectionSync(
            CassoOpenPlatformClient.ConfiguredConnection conn,
            String fromStr,
            String toStr
    ) {
        String acctId = conn.accountId();
        long nowMs = System.currentTimeMillis();

        BankSyncRun latestRun = bankSyncRunRepository
                .findTopByAccountIdOrderByCreatedAtEpochMsDescIdDesc(acctId)
                .orElse(null);
        BankConnectionState state = bankConnectionStateRepository.findById(acctId).orElse(null);

        long retryAfterSeconds = computeRetryAfterSeconds(acctId, latestRun, state, nowMs);
        if (retryAfterSeconds > 0) {
            return BankStatementDTOs.SyncItemResult.builder()
                    .accountId(acctId)
                    .ok(false)
                    .fromDate(fromStr)
                    .toDate(toStr)
                    .errorCode("RATE_LIMIT")
                    .message("Kết nối này vừa được gọi, vui lòng thử lại sau " + retryAfterSeconds + " giây.")
                    .retryAfterSeconds(retryAfterSeconds)
                    .build();
        }

        try {
            CassoOpenPlatformClient.FetchedTransactionsResult fetched = cassoClient.fetchTransactions(
                    acctId, fromStr, toStr, conn.accountNumbers());

            PersistenceBatchResult batchResult = persistTransactionsAndRecordRun(acctId, fromStr, toStr, fetched);

            List<PaymentService.CreditTransactionCandidate> creditCandidates = batchResult.creditCandidates();
            List<Long> settledOrderIds = paymentService.reconcileCreditTransactions(
                    creditCandidates,
                    "VIETQR_BANK_TRANSFER",
                    "Casso Transactions V3",
                    "Đối soát sao kê Casso Open Platform (" + acctId + ")"
            );

            return BankStatementDTOs.SyncItemResult.builder()
                    .accountId(acctId)
                    .ok(true)
                    .fromDate(fromStr)
                    .toDate(toStr)
                    .fetched(fetched.transactions().size())
                    .inserted(batchResult.inserted())
                    .skipped(batchResult.skipped())
                    .settledOrdersCount(settledOrderIds.size())
                    .settledOrderIds(settledOrderIds)
                    .warning(fetched.warningMessage())
                    .build();
        } catch (CassoApiException ex) {
            String errCode = ex.getErrorCode() != null ? ex.getErrorCode().toUpperCase(Locale.ROOT) : "CASSO_ERROR";
            if (GLOBAL_ABORT_ERROR_CODES.contains(errCode)) {
                throw ex;
            }

            long errNowMs = System.currentTimeMillis();
            String nowIso = Instant.ofEpochMilli(errNowMs).toString();

            if ("RATE_LIMIT".equals(errCode) || "RATE_LIMITED".equals(errCode)
                    || ex.getHttpStatus() == HttpStatus.TOO_MANY_REQUESTS) {
                long blockedUntil = errNowMs + COOLDOWN_MS;
                BankConnectionState updated = state != null ? state : new BankConnectionState();
                updated.setAccountId(acctId);
                if (updated.getStatus() == null || updated.getStatus().isBlank()) {
                    updated.setStatus("ready");
                }
                updated.setRateLimitedUntilEpochMs(blockedUntil);
                updated.setUpdatedAt(nowIso);
                bankConnectionStateRepository.save(updated);

                return BankStatementDTOs.SyncItemResult.builder()
                        .accountId(acctId)
                        .ok(false)
                        .fromDate(fromStr)
                        .toDate(toStr)
                        .errorCode("RATE_LIMIT")
                        .message("Kết nối này vừa được gọi, vui lòng thử lại sau 60 giây.")
                        .retryAfterSeconds(60L)
                        .build();
            }

            saveConnectionStateError(acctId, errCode, ex.getMessage());

            return BankStatementDTOs.SyncItemResult.builder()
                    .accountId(acctId)
                    .ok(false)
                    .fromDate(fromStr)
                    .toDate(toStr)
                    .errorCode(errCode)
                    .message(ex.getMessage())
                    .build();
        }
    }

    private void saveConnectionStateError(String accountId, String errCode, String message) {
        String normalizedCode = errCode != null ? errCode.toUpperCase(Locale.ROOT) : "CASSO_ERROR";
        String mappedStatus = PENDING_ERROR_CODES.contains(normalizedCode) ? "pending" : "error";
        BankConnectionState errState = bankConnectionStateRepository.findById(accountId)
                .orElseGet(BankConnectionState::new);
        errState.setAccountId(accountId);
        errState.setStatus(mappedStatus);
        errState.setErrorCode(normalizedCode);
        errState.setErrorMessage(truncate(message, 500));
        errState.setUpdatedAt(Instant.now().toString());
        bankConnectionStateRepository.save(errState);
    }

    private record PersistenceBatchResult(
            int inserted,
            int skipped,
            List<PaymentService.CreditTransactionCandidate> creditCandidates
    ) {}

    private PersistenceBatchResult persistTransactionsAndRecordRun(
            String accountId,
            String fromDate,
            String toDate,
            CassoOpenPlatformClient.FetchedTransactionsResult fetched
    ) {
        Map<String, String> fetchedAccountNames = new HashMap<>();
        for (CassoOpenPlatformClient.FetchedAccountInfo info : fetched.accounts()) {
            if (info.accountNumber() != null && info.accountName() != null) {
                fetchedAccountNames.put(info.accountNumber(), info.accountName());
            }
        }

        long nowMs = System.currentTimeMillis();
        String nowIso = Instant.ofEpochMilli(nowMs).toString();

        Map<String, BankTransaction> dedupedBatch = new LinkedHashMap<>();
        List<PaymentService.CreditTransactionCandidate> creditCandidates = new ArrayList<>();
        int totalReceived = fetched.transactions().size();
        int skippedCount = 0;

        for (JsonNode txNode : fetched.transactions()) {
            String accNum = trimToNull(txNode, "accountNumber");
            String txDate = trimToNull(txNode, "transactionDate");
            Double amount = doubleOrNull(txNode, "amount");
            if (accNum == null || txDate == null || amount == null || Double.isNaN(amount)) {
                skippedCount++;
                continue;
            }

            String txDatetime = trimToNull(txNode, "transactionDateTime");
            if (txDatetime == null) {
                txDatetime = trimToNull(txNode, "transactionDatetime");
            }
            String reference = trimToNull(txNode, "reference");
            String description = trimToNull(txNode, "description");
            String accName = trimToNull(txNode, "accountName");
            if (accName == null) {
                accName = fetchedAccountNames.get(accNum);
            }
            String bookingDate = trimToNull(txNode, "bookingDate");
            String virtualAccountNumber = trimToNull(txNode, "virtualAccountNumber");
            Double runningBalance = doubleOrNull(txNode, "runningBalance");
            String counterAccountNumber = trimToNull(txNode, "counterAccountNumber");
            String counterAccountName = trimToNull(txNode, "counterAccountName");
            String counterAccountBankName = trimToNull(txNode, "counterAccountBankName");

            String dedupKey = buildDedupKey(accountId, accNum, reference, txDatetime, amount, description);
            if (dedupedBatch.containsKey(dedupKey)) {
                skippedCount++;
                continue;
            }

            String rawJson;
            try {
                rawJson = objectMapper.writeValueAsString(txNode);
            } catch (Exception ex) {
                rawJson = txNode.toString();
            }

            BankTransaction entity = BankTransaction.builder()
                    .dedupKey(dedupKey)
                    .accountId(accountId)
                    .accountNumber(accNum)
                    .accountName(truncate(accName, 255))
                    .transactionDate(truncate(txDate, 16))
                    .transactionDatetime(truncate(txDatetime, 64))
                    .bookingDate(truncate(bookingDate, 32))
                    .virtualAccountNumber(truncate(virtualAccountNumber, 64))
                    .amount(amount)
                    .description(description)
                    .reference(truncate(reference, 191))
                    .runningBalance(runningBalance)
                    .counterAccountNumber(truncate(counterAccountNumber, 64))
                    .counterAccountName(truncate(counterAccountName, 255))
                    .counterAccountBankName(truncate(counterAccountBankName, 255))
                    .rawJson(rawJson)
                    .firstSeenAt(nowIso)
                    .build();

            dedupedBatch.put(dedupKey, entity);

            if (amount > 0) {
                String txRef = reference != null
                        ? ("CASSO-" + accountId + "-" + reference)
                        : ("CASSO-" + sha256Hex(dedupKey).substring(0, 32));
                OffsetDateTime parsedTime = parseOffsetDateTime(txDatetime);
                creditCandidates.add(new PaymentService.CreditTransactionCandidate(
                        txRef, amount, description, parsedTime, txDate
                ));
            }
        }

        final int inBatchDuplicates = skippedCount;
        Integer insertedInDb = transactionTemplate.execute(status -> {
            List<BankTransaction> toInsert = new ArrayList<>();
            if (!dedupedBatch.isEmpty()) {
                Set<String> existingKeys = findExistingDedupKeysChunked(dedupedBatch.keySet());
                for (Map.Entry<String, BankTransaction> entry : dedupedBatch.entrySet()) {
                    if (!existingKeys.contains(entry.getKey())) {
                        toInsert.add(entry.getValue());
                    }
                }
                if (!toInsert.isEmpty()) {
                    bankTransactionRepository.saveAll(toInsert);
                }
            }

            BankConnectionState connState = bankConnectionStateRepository.findById(accountId)
                    .orElseGet(BankConnectionState::new);
            connState.setAccountId(accountId);
            connState.setStatus("ready");
            connState.setErrorCode(null);
            connState.setErrorMessage(null);
            connState.setRateLimitedUntilEpochMs(null);
            connState.setUpdatedAt(nowIso);
            bankConnectionStateRepository.save(connState);

            int insertedCount = toInsert.size();
            int skippedTotal = inBatchDuplicates + (dedupedBatch.size() - insertedCount);
            bankSyncRunRepository.save(BankSyncRun.builder()
                    .accountId(accountId)
                    .fromDate(fromDate)
                    .toDate(toDate)
                    .fetched(totalReceived)
                    .inserted(insertedCount)
                    .skipped(skippedTotal)
                    .createdAt(nowIso)
                    .createdAtEpochMs(nowMs)
                    .build());

            return insertedCount;
        });

        int finalInserted = insertedInDb != null ? insertedInDb : 0;
        int finalSkipped = inBatchDuplicates + (dedupedBatch.size() - finalInserted);
        return new PersistenceBatchResult(finalInserted, finalSkipped, creditCandidates);
    }

    private Set<String> findExistingDedupKeysChunked(Set<String> keys) {
        Set<String> found = new HashSet<>();
        List<String> list = new ArrayList<>(keys);
        for (int i = 0; i < list.size(); i += 500) {
            List<String> chunk = list.subList(i, Math.min(i + 500, list.size()));
            found.addAll(bankTransactionRepository.findExistingDedupKeys(chunk));
        }
        return found;
    }

    public static String buildDedupKey(
            String accountId,
            String accountNumber,
            String reference,
            String txDatetime,
            double amount,
            String description
    ) {
        String raw;
        if (reference != null && !reference.isBlank()) {
            raw = accountId + "|" + accountNumber + "|" + reference.trim();
        } else {
            String dt = txDatetime != null ? txDatetime.trim() : "";
            BigDecimal bd = BigDecimal.valueOf(amount).stripTrailingZeros();
            if (bd.compareTo(BigDecimal.ZERO) == 0) {
                bd = BigDecimal.ZERO;
            }
            String descHash = sha256Hex(description != null ? description.trim() : "");
            raw = accountId + "|" + accountNumber + "|" + dt + "|" + bd.toPlainString() + "|" + descHash;
        }
        if (raw.length() <= 191) {
            return raw;
        }
        String compact = accountId + "|" + accountNumber + "|sha:" + sha256Hex(raw);
        return compact.length() <= 191 ? compact : sha256Hex(raw);
    }

    private static String sha256Hex(String value) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] digest = md.digest(value.getBytes(StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder(digest.length * 2);
            for (byte b : digest) {
                sb.append(String.format("%02x", b));
            }
            return sb.toString();
        } catch (Exception ex) {
            throw new IllegalStateException("SHA-256 unavailable", ex);
        }
    }

    private LocalDate[] validateSyncDateRange(String fromDateRaw, String toDateRaw) {
        if (fromDateRaw == null || fromDateRaw.isBlank() || toDateRaw == null || toDateRaw.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng chọn đủ Từ ngày và Đến ngày.");
        }
        LocalDate from;
        LocalDate to;
        try {
            from = LocalDate.parse(fromDateRaw.trim());
            to = LocalDate.parse(toDateRaw.trim());
        } catch (Exception ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Định dạng ngày phải là YYYY-MM-DD.");
        }
        LocalDate todayVn = LocalDate.now(VN_ZONE);
        if (from.isAfter(to)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Từ ngày không được lớn hơn Đến ngày.");
        }
        if (to.isAfter(todayVn)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Đến ngày không được sau ngày hôm nay.");
        }
        if (from.isBefore(todayVn.minusMonths(12))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Chỉ tra cứu được tối đa 12 tháng gần nhất.");
        }
        return new LocalDate[]{from, to};
    }

    private LocalDate parseDateOrDefault(String raw, LocalDate fallback) {
        if (raw == null || raw.isBlank()) {
            return fallback;
        }
        try {
            return LocalDate.parse(raw.trim());
        } catch (Exception ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Định dạng ngày không hợp lệ (cần YYYY-MM-DD)");
        }
    }

    private CassoOpenPlatformClient.ConfiguredAccount resolveSelectedAccount(
            List<CassoOpenPlatformClient.ConfiguredAccount> accounts,
            String accountId,
            String accountNumber
    ) {
        if (!accountNumber.isEmpty()) {
            for (CassoOpenPlatformClient.ConfiguredAccount acc : accounts) {
                if (acc.accountNumber().equals(accountNumber)
                        && (accountId.isEmpty() || acc.accountId().equals(accountId))) {
                    return acc;
                }
            }
        }
        if (!accountId.isEmpty()) {
            for (CassoOpenPlatformClient.ConfiguredAccount acc : accounts) {
                if (acc.accountId().equals(accountId)) {
                    return acc;
                }
            }
        }
        return null;
    }

    private BankStatementDTOs.StatementAccountItem buildStatementAccountItem(
            CassoOpenPlatformClient.ConfiguredAccount acc,
            List<String> connectionNumbers,
            BankConnectionState state,
            BankSyncRun latestRun,
            List<BankTransaction> allStoredForConfigured
    ) {
        List<BankTransaction> accountTxs = allStoredForConfigured.stream()
                .filter(tx -> acc.accountId().equals(tx.getAccountId()))
                .filter(tx -> acc.accountNumber().isEmpty()
                        ? false
                        : acc.accountNumber().equals(tx.getAccountNumber()))
                .sorted(BANK_TX_DESC_COMPARATOR)
                .toList();

        String accountName = accountTxs.stream()
                .map(BankTransaction::getAccountName)
                .filter(name -> name != null && !name.isBlank())
                .findFirst()
                .orElse(null);

        BankTransaction latestBalanceTx = accountTxs.stream()
                .filter(tx -> tx.getRunningBalance() != null)
                .findFirst()
                .orElse(null);

        Double latestBalance = latestBalanceTx != null ? latestBalanceTx.getRunningBalance() : null;
        String latestBalanceAt = latestBalanceTx != null
                ? (latestBalanceTx.getTransactionDatetime() != null && !latestBalanceTx.getTransactionDatetime().isBlank()
                ? latestBalanceTx.getTransactionDatetime()
                : latestBalanceTx.getTransactionDate())
                : null;

        String status;
        String errorCode = null;
        String errorMessage = null;
        if (state != null) {
            if ("error".equalsIgnoreCase(state.getStatus())) {
                status = "error";
                errorCode = state.getErrorCode();
                errorMessage = state.getErrorMessage();
            } else if ("pending".equalsIgnoreCase(state.getStatus())) {
                status = "pending";
                errorCode = state.getErrorCode();
                errorMessage = state.getErrorMessage();
            } else {
                if (acc.accountNumber().isEmpty()) {
                    status = "pending";
                    errorCode = "IDENTITY_REQUIRED";
                    errorMessage = "Tài khoản đang chờ Casso xác thực, chưa lấy được giao dịch.";
                } else {
                    status = "ready";
                }
            }
        } else {
            if (acc.accountNumber().isEmpty()) {
                status = "pending";
                errorCode = "IDENTITY_REQUIRED";
                errorMessage = "Tài khoản đang chờ Casso xác thực, chưa lấy được giao dịch.";
            } else {
                status = "ready";
            }
        }

        List<String> siblings = connectionNumbers.stream()
                .filter(num -> !num.equals(acc.accountNumber()))
                .toList();

        BankStatementDTOs.LastSyncInfo lastSync = latestRun != null
                ? BankStatementDTOs.LastSyncInfo.builder()
                .fromDate(latestRun.getFromDate())
                .toDate(latestRun.getToDate())
                .createdAt(latestRun.getCreatedAt())
                .build()
                : null;

        List<BankTransaction> storedScopeTxs = acc.accountNumber().isEmpty()
                ? allStoredForConfigured.stream().filter(tx -> acc.accountId().equals(tx.getAccountId())).toList()
                : accountTxs;

        return BankStatementDTOs.StatementAccountItem.builder()
                .accountId(acc.accountId())
                .accountNumber(acc.accountNumber())
                .accountName(accountName)
                .latestBalance(latestBalance)
                .latestBalanceAt(latestBalanceAt)
                .status(status)
                .errorCode(errorCode)
                .errorMessage(errorMessage)
                .siblingAccountNumbers(siblings)
                .lastSync(lastSync)
                .stored(computeStoredStats(storedScopeTxs))
                .build();
    }

    private BankStatementDTOs.StatementSummary buildSummary(
            List<BankTransaction> sortedRangeTxs,
            boolean singleAccountNumberView
    ) {
        long creditCount = 0;
        double creditTotal = 0.0;
        long debitCount = 0;
        double debitTotal = 0.0;

        for (BankTransaction tx : sortedRangeTxs) {
            double amt = tx.getAmount() != null ? tx.getAmount() : 0.0;
            if (amt > 0) {
                creditCount++;
                creditTotal += amt;
            } else if (amt < 0) {
                debitCount++;
                debitTotal += Math.abs(amt);
            }
        }

        Double openingBalance = null;
        Double closingBalance = null;
        if (singleAccountNumberView && !sortedRangeTxs.isEmpty()) {
            BankTransaction newest = sortedRangeTxs.get(0);
            BankTransaction oldest = sortedRangeTxs.get(sortedRangeTxs.size() - 1);
            if (newest.getRunningBalance() != null && oldest.getRunningBalance() != null && oldest.getAmount() != null) {
                closingBalance = newest.getRunningBalance();
                openingBalance = oldest.getRunningBalance() - oldest.getAmount();
            }
        }

        return BankStatementDTOs.StatementSummary.builder()
                .creditCount(creditCount)
                .creditTotal(creditTotal)
                .debitCount(debitCount)
                .debitTotal(debitTotal)
                .openingBalance(openingBalance)
                .closingBalance(closingBalance)
                .build();
    }

    private BankStatementDTOs.StoredStats computeStoredStats(List<BankTransaction> txs) {
        if (txs == null || txs.isEmpty()) {
            return BankStatementDTOs.StoredStats.builder()
                    .count(0)
                    .firstDate(null)
                    .lastDate(null)
                    .build();
        }
        String minDate = null;
        String maxDate = null;
        for (BankTransaction tx : txs) {
            String d = tx.getTransactionDate();
            if (d == null || d.isBlank()) {
                continue;
            }
            if (minDate == null || d.compareTo(minDate) < 0) {
                minDate = d;
            }
            if (maxDate == null || d.compareTo(maxDate) > 0) {
                maxDate = d;
            }
        }
        return BankStatementDTOs.StoredStats.builder()
                .count(txs.size())
                .firstDate(minDate)
                .lastDate(maxDate)
                .build();
    }

    private long computeRetryAfterSeconds(
            String accountId,
            BankSyncRun latestRun,
            BankConnectionState state,
            long nowMs
    ) {
        long runUntil = latestRun != null ? latestRun.getCreatedAtEpochMs() + COOLDOWN_MS : 0L;
        long rateUntil = (state != null && state.getRateLimitedUntilEpochMs() != null)
                ? state.getRateLimitedUntilEpochMs()
                : 0L;
        long maxUntil = Math.max(runUntil, rateUntil);
        if (maxUntil <= nowMs) {
            return 0L;
        }
        return (maxUntil - nowMs + 999L) / 1000L;
    }

    private BankStatementDTOs.TransactionItem toTransactionItem(BankTransaction tx) {
        return BankStatementDTOs.TransactionItem.builder()
                .id(tx.getId())
                .dedupKey(tx.getDedupKey())
                .accountId(tx.getAccountId())
                .accountNumber(tx.getAccountNumber())
                .accountName(tx.getAccountName())
                .transactionDate(tx.getTransactionDate())
                .transactionDatetime(tx.getTransactionDatetime())
                .bookingDate(tx.getBookingDate())
                .virtualAccountNumber(tx.getVirtualAccountNumber())
                .amount(tx.getAmount())
                .description(tx.getDescription())
                .reference(tx.getReference())
                .runningBalance(tx.getRunningBalance())
                .counterAccountNumber(tx.getCounterAccountNumber())
                .counterAccountName(tx.getCounterAccountName())
                .counterAccountBankName(tx.getCounterAccountBankName())
                .rawJson(tx.getRawJson())
                .firstSeenAt(tx.getFirstSeenAt())
                .build();
    }

    private static final Comparator<BankTransaction> BANK_TX_DESC_COMPARATOR = (a, b) -> {
        long ta = sortEpochMillis(a);
        long tb = sortEpochMillis(b);
        int cmp = Long.compare(tb, ta);
        if (cmp != 0) {
            return cmp;
        }
        long ida = a.getId() != null ? a.getId() : 0L;
        long idb = b.getId() != null ? b.getId() : 0L;
        return Long.compare(idb, ida);
    };

    private static long sortEpochMillis(BankTransaction tx) {
        if (tx == null) {
            return 0L;
        }
        String dt = tx.getTransactionDatetime();
        if (dt != null && !dt.isBlank()) {
            OffsetDateTime odt = parseOffsetDateTime(dt);
            if (odt != null) {
                return odt.toInstant().toEpochMilli();
            }
            try {
                return LocalDateTime.parse(dt.trim()).atZone(VN_ZONE).toInstant().toEpochMilli();
            } catch (Exception ignored) {
                // fallback to date below
            }
        }
        String d = tx.getTransactionDate();
        if (d != null && !d.isBlank()) {
            try {
                return LocalDate.parse(d.trim()).atStartOfDay(VN_ZONE).toInstant().toEpochMilli();
            } catch (Exception ignored) {
                return 0L;
            }
        }
        return 0L;
    }

    private static OffsetDateTime parseOffsetDateTime(String raw) {
        if (raw == null || raw.isBlank()) {
            return null;
        }
        try {
            return OffsetDateTime.parse(raw.trim());
        } catch (Exception ex) {
            return null;
        }
    }

    private static String trimToNull(JsonNode node, String field) {
        if (node == null || !node.hasNonNull(field)) {
            return null;
        }
        String val = node.get(field).asText();
        if (val == null) {
            return null;
        }
        String trimmed = val.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private static Double doubleOrNull(JsonNode node, String field) {
        if (node == null || !node.hasNonNull(field)) {
            return null;
        }
        JsonNode valNode = node.get(field);
        if (valNode.isNumber()) {
            return valNode.asDouble();
        }
        if (valNode.isTextual()) {
            try {
                return Double.parseDouble(valNode.asText().trim());
            } catch (NumberFormatException ignored) {
                return null;
            }
        }
        return null;
    }

    private static String truncate(String val, int maxLen) {
        if (val == null) {
            return null;
        }
        return val.length() <= maxLen ? val : val.substring(0, maxLen);
    }
}
