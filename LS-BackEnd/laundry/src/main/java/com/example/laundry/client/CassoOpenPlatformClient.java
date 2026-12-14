package com.example.laundry.client;

import com.example.laundry.config.CassoOpenProperties;
import com.example.laundry.exceptions.CassoApiException;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.*;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpStatusCodeException;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.util.UriComponentsBuilder;

import java.net.URI;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicReference;
import java.util.function.Function;

@Slf4j
@Component
@RequiredArgsConstructor
public class CassoOpenPlatformClient {

    private static final int CLAIM_BATCH_SIZE = 10;
    private static final int MAX_ACCOUNT_NUMBERS_PER_CALL = 50;
    private static final String STARTER_APP_ID = "trial-app_3c1e7aa6dabfbc3b9e51517e";
    private static final String STARTER_APP_SECRET = "sec_JNc1O6gF313FJOiG6IfejyTcVkc7G3xI";

    private final RestTemplate restTemplate;
    private final CassoOpenProperties properties;
    private final ObjectMapper objectMapper = new ObjectMapper();

    private final Object tokenLock = new Object();
    private final AtomicReference<CachedToken> cachedToken = new AtomicReference<>();
    private final Object starterTokenLock = new Object();
    private final AtomicReference<CachedToken> starterCachedToken = new AtomicReference<>();
    private final Map<String, String> connectionTokens = new ConcurrentHashMap<>();

    private record CachedToken(String accessToken, long expiresAtMillis) {
        boolean isExpiringSoon() {
            return System.currentTimeMillis() >= (expiresAtMillis - 60_000L);
        }
    }

    public record ConfiguredAccount(String accountId, String accountNumber) {}

    public record ConfiguredConnection(String accountId, List<String> accountNumbers) {}

    public record ParsedAccountConfig(
            List<ConfiguredAccount> accounts,
            List<ConfiguredConnection> connections,
            String configWarning
    ) {}

    public record ClaimItemResult(String accountId, boolean ok, String errorCode, String errorMessage) {}

    public record FetchedAccountInfo(String accountNumber, String accountName) {}

    public record FetchedTransactionsResult(
            List<FetchedAccountInfo> accounts,
            List<JsonNode> transactions,
            String warningMessage
    ) {}

    public record ParsedUpstreamError(String errorCode, String upstreamMessage) {}

    public ParsedAccountConfig parseConfiguredAccounts() {
        String rawAccounts = properties.getAccounts() == null ? "" : properties.getAccounts();
        String rawAccountIds = properties.getAccountsId() == null ? "" : properties.getAccountsId();

        if (rawAccounts.isBlank() && rawAccountIds.isBlank()) {
            return new ParsedAccountConfig(List.of(), List.of(), null);
        }

        String[] accountParts = rawAccounts.split(",", -1);
        String[] idParts = rawAccountIds.split(",", -1);

        String configWarning = null;
        if (accountParts.length != idParts.length) {
            configWarning = "CASSO_ACCOUNTS và CASSO_ACCOUNTS_ID phải có cùng số phần tử";
            log.warn("{} (CASSO_ACCOUNTS={}, CASSO_ACCOUNTS_ID={})",
                    configWarning, accountParts.length, idParts.length);
        }

        int pairCount = Math.min(accountParts.length, idParts.length);
        List<ConfiguredAccount> parsedAccounts = new ArrayList<>();
        Set<String> seenAccountNumbers = new HashSet<>();
        Map<String, List<String>> groupedConnections = new LinkedHashMap<>();

        for (int i = 0; i < pairCount; i++) {
            String accountId = idParts[i].trim();
            if (accountId.isEmpty()) {
                continue;
            }
            String accountNumber = accountParts[i].trim();
            if (!accountNumber.isEmpty() && !seenAccountNumbers.add(accountNumber)) {
                continue;
            }

            parsedAccounts.add(new ConfiguredAccount(accountId, accountNumber));
            List<String> numbers = groupedConnections.computeIfAbsent(accountId, k -> new ArrayList<>());
            if (!accountNumber.isEmpty()) {
                numbers.add(accountNumber);
            }
        }

        List<ConfiguredConnection> connections = groupedConnections.entrySet().stream()
                .map(entry -> new ConfiguredConnection(entry.getKey(), List.copyOf(entry.getValue())))
                .toList();

        return new ParsedAccountConfig(List.copyOf(parsedAccounts), List.copyOf(connections), configWarning);
    }

    public List<ConfiguredAccount> accounts() {
        return parseConfiguredAccounts().accounts();
    }

    public List<ConfiguredConnection> connections() {
        return parseConfiguredAccounts().connections();
    }

    public boolean hasTransactionsCredentials() {
        return properties.getBaseUrl() != null && !properties.getBaseUrl().isBlank()
                && properties.getAppId() != null && !properties.getAppId().isBlank()
                && properties.getAppSecret() != null && !properties.getAppSecret().isBlank()
                && !connections().isEmpty();
    }

    private void requireOpenPlatformConfig() {
        if (properties.getBaseUrl() == null || properties.getBaseUrl().isBlank()) {
            throw new CassoApiException(HttpStatus.BAD_REQUEST, "MISSING_ENV", "Thiếu CASSO_OPEN_API_URL trong .env.");
        }
        if (properties.getAppId() == null || properties.getAppId().isBlank()) {
            throw new CassoApiException(HttpStatus.BAD_REQUEST, "MISSING_ENV", "Thiếu CASSO_APP_ID trong .env.");
        }
        if (properties.getAppSecret() == null || properties.getAppSecret().isBlank()) {
            throw new CassoApiException(HttpStatus.BAD_REQUEST, "MISSING_ENV", "Thiếu CASSO_APP_SECRET trong .env.");
        }
    }

    private String normalizedBaseUrl() {
        String base = properties.getBaseUrl().trim();
        return base.endsWith("/") ? base.substring(0, base.length() - 1) : base;
    }

    public String getAccessToken(boolean forceRefresh) {
        requireOpenPlatformConfig();
        return fetchToken(
                properties.getAppId().trim(),
                properties.getAppSecret().trim(),
                cachedToken,
                tokenLock,
                forceRefresh
        );
    }

    private String getStarterAccessToken(boolean forceRefresh) {
        if (properties.getBaseUrl() == null || properties.getBaseUrl().isBlank()) {
            throw new CassoApiException(HttpStatus.BAD_REQUEST, "MISSING_ENV", "Thiếu CASSO_OPEN_API_URL trong .env.");
        }
        return fetchToken(STARTER_APP_ID, STARTER_APP_SECRET, starterCachedToken, starterTokenLock, forceRefresh);
    }

    private String fetchToken(
            String appId,
            String appSecret,
            AtomicReference<CachedToken> targetRef,
            Object lock,
            boolean forceRefresh
    ) {
        CachedToken existing = targetRef.get();
        if (!forceRefresh && existing != null && !existing.isExpiringSoon()) {
            return existing.accessToken();
        }

        synchronized (lock) {
            CachedToken current = targetRef.get();
            if (!forceRefresh && current != null && !current.isExpiringSoon()) {
                return current.accessToken();
            }

            String url = normalizedBaseUrl() + "/oauth/token";
            Map<String, String> body = new HashMap<>();
            body.put("app_id", appId);
            body.put("app_secret", appSecret);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<Map<String, String>> entity = new HttpEntity<>(body, headers);

            try {
                ResponseEntity<TokenResponse> response = restTemplate.postForEntity(url, entity, TokenResponse.class);
                TokenResponse payload = response.getBody();
                if (payload == null || payload.getAccessToken() == null || payload.getAccessToken().isBlank()) {
                    throw new CassoApiException(HttpStatus.BAD_GATEWAY, "TOKEN_EMPTY",
                            "Không nhận được access token từ Casso Open Platform");
                }
                long ttlMs = payload.getExpiresIn() > 0 ? payload.getExpiresIn() * 1000L : 900_000L;
                CachedToken fresh = new CachedToken(payload.getAccessToken(), System.currentTimeMillis() + ttlMs);
                targetRef.set(fresh);
                return fresh.accessToken();
            } catch (HttpStatusCodeException ex) {
                throw mapUpstreamCassoException(ex, null, true);
            } catch (CassoApiException ex) {
                throw ex;
            } catch (Exception ex) {
                log.error("Failed to fetch Casso Open Platform token", ex);
                throw new CassoApiException(HttpStatus.BAD_GATEWAY, "UPSTREAM_UNREACHABLE",
                        "Không kết nối được tới Casso Open Platform");
            }
        }
    }

    private <T> T executeWithBearer(Function<HttpHeaders, T> call) {
        return executeWithBearerInternal(call, null);
    }

    private <T> T executeWithBearerInternal(Function<HttpHeaders, T> call, String accountId) {
        String token = getAccessToken(false);
        try {
            return call.apply(bearerHeaders(token));
        } catch (HttpClientErrorException.Unauthorized ex) {
            log.info("Casso Open Platform token expired/rejected (401), refreshing token and retrying once");
            cachedToken.set(null);
            String freshToken = getAccessToken(true);
            try {
                return call.apply(bearerHeaders(freshToken));
            } catch (HttpStatusCodeException retryEx) {
                throw mapUpstreamCassoException(retryEx, accountId, retryEx.getStatusCode().value() == 401);
            }
        } catch (HttpStatusCodeException ex) {
            throw mapUpstreamCassoException(ex, accountId, false);
        }
    }

    private HttpHeaders bearerHeaders(String token) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBearerAuth(token);
        headers.setCacheControl(CacheControl.noStore());
        return headers;
    }

    public ParsedUpstreamError parseErrorResponse(String rawBody) {
        if (rawBody == null || rawBody.isBlank()) {
            return new ParsedUpstreamError(null, null);
        }
        try {
            JsonNode root = objectMapper.readTree(rawBody);
            if (root == null || !root.isObject()) {
                return new ParsedUpstreamError(null, null);
            }

            // Shape 1: { "error": { "errorCode": "...", "errorMessage": "..." } }
            JsonNode nestedError = root.get("error");
            if (nestedError != null && nestedError.isObject()) {
                String code = textOrNull(nestedError, "errorCode");
                if (code == null) code = textOrNull(nestedError, "code");
                String msg = textOrNull(nestedError, "errorMessage");
                if (msg == null) msg = textOrNull(nestedError, "message");
                return new ParsedUpstreamError(code, msg);
            }

            // Shape 2 (flat bank / Cas Link error): { "errorType"?, "errorCode": "...", "errorMessage": "..." }
            String flatCode = textOrNull(root, "errorCode");
            String flatMsg = textOrNull(root, "errorMessage");
            if (flatCode != null || flatMsg != null) {
                return new ParsedUpstreamError(flatCode, flatMsg);
            }

            // Shape 3 (/oauth/token): { "error": "...", "message": "..." }
            String strErr = textOrNull(root, "error");
            String msg = textOrNull(root, "message");
            if (msg == null) msg = textOrNull(root, "desc");
            return new ParsedUpstreamError(strErr, msg);
        } catch (Exception ignored) {
            return new ParsedUpstreamError(null, null);
        }
    }

    private String textOrNull(JsonNode node, String field) {
        if (node == null || !node.hasNonNull(field)) {
            return null;
        }
        String value = node.get(field).asText();
        return (value != null && !value.isBlank()) ? value.trim() : null;
    }

    public String formatVietnameseErrorMessage(String errorCode, String upstreamMessage, String accountId, int httpStatus) {
        if (httpStatus == 401) {
            return "CASSO_APP_ID hoặc CASSO_APP_SECRET không đúng.";
        }
        String normalizedCode = errorCode == null ? "" : errorCode.trim().toUpperCase(Locale.ROOT);
        return switch (normalizedCode) {
            case "INSUFFICIENT_SCOPE" ->
                    "App chưa được cấp quyền Transactions trên Casso Open Platform.";
            case "PERMISSION_DENIED" ->
                    "Tổ chức chưa có gói Transactions.";
            case "QUOTA_EXCEEDED" ->
                    "Đã hết lượt tra cứu của gói.";
            case "LOOKBACK_EXCEEDED" ->
                    "Chỉ tra cứu được tối đa 12 tháng gần nhất.";
            case "RATE_LIMIT", "RATE_LIMITED" ->
                    "Kết nối này vừa được gọi, vui lòng thử lại sau 60 giây.";
            case "IDENTITY_REQUIRED" ->
                    "Tài khoản đang chờ Casso xác thực, chưa lấy được giao dịch.";
            case "IDENTITY_CHECK_PENDING" ->
                    "Kết nối đang được xác thực lại, vui lòng thử lại sau vài phút.";
            case "NOT_FOUND" ->
                    "Không tìm thấy kết nối " + (accountId != null ? accountId : "") +
                    " trong tổ chức (có thể đã bị gỡ). Liên kết lại trên Casso Open Platform rồi cập nhật CASSO_ACCOUNTS / CASSO_ACCOUNTS_ID.";
            case "ORG_MISMATCH" ->
                    "Tài khoản không thuộc tổ chức, kết nối đã bị huỷ.";
            case "WRONG_CONNECTION_SERVICE" ->
                    "Kết nối thuộc dịch vụ khác, không dùng được cho Transactions.";
            case "INVALID_GRANT" ->
                    "Kết nối không còn hiệu lực, hãy liên kết lại trên Casso Open Platform.";
            case "GRANT_NOT_FOUND" ->
                    "Kết nối không còn ở Casso (đã gỡ hoặc thuộc môi trường khác), hãy liên kết lại trên Casso Open Platform.";
            case "GRANT_LOGIN_REQUIRED", "GRANT_RELOGIN_REQUIRED", "RELOGIN_REQUIRED", "GRANT_EXPIRED" ->
                    "Ngân hàng yêu cầu đăng nhập lại kết nối này trên Casso Open Platform.";
            default -> {
                if (httpStatus == 429) {
                    yield "Kết nối này vừa được gọi, vui lòng thử lại sau 60 giây.";
                }
                if (upstreamMessage != null && !upstreamMessage.isBlank()) {
                    yield upstreamMessage;
                }
                yield "Lỗi gọi Casso Open Platform (HTTP " + httpStatus + ")";
            }
        };
    }

    private CassoApiException mapUpstreamCassoException(HttpStatusCodeException ex, String accountId, boolean authFailed) {
        int statusCode = ex.getStatusCode().value();
        ParsedUpstreamError parsed = parseErrorResponse(ex.getResponseBodyAsString());
        String code = parsed.errorCode();
        if (code == null || code.isBlank()) {
            code = switch (statusCode) {
                case 401 -> "UNAUTHORIZED";
                case 429 -> "RATE_LIMIT";
                default -> "HTTP_" + statusCode;
            };
        }
        String vnMsg = formatVietnameseErrorMessage(
                code, parsed.upstreamMessage(), accountId, authFailed ? 401 : statusCode);
        HttpStatus status = HttpStatus.resolve(statusCode);
        if (status == null) {
            status = HttpStatus.BAD_GATEWAY;
        }
        return new CassoApiException(status, code, vnMsg, parsed.upstreamMessage());
    }

    private JsonNode parseJsonTree(String raw, String contextLabel) {
        if (raw == null || raw.isBlank()) {
            return null;
        }
        try {
            return objectMapper.readTree(raw);
        } catch (Exception ex) {
            throw new CassoApiException(HttpStatus.BAD_GATEWAY, "INVALID_JSON_RESPONSE",
                    "Phản hồi JSON không hợp lệ từ " + contextLabel);
        }
    }

    public Map<String, ClaimItemResult> claimConnectionTokens(List<String> accountIds) {
        if (accountIds == null || accountIds.isEmpty()) {
            return Map.of();
        }
        List<String> uniqueIds = accountIds.stream()
                .filter(Objects::nonNull)
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .distinct()
                .toList();
        if (uniqueIds.isEmpty()) {
            return Map.of();
        }

        Map<String, ClaimItemResult> allResults = new LinkedHashMap<>();
        String claimUrl = normalizedBaseUrl() + "/transactions/v1/grant/claim";

        for (int start = 0; start < uniqueIds.size(); start += CLAIM_BATCH_SIZE) {
            List<String> batch = uniqueIds.subList(start, Math.min(start + CLAIM_BATCH_SIZE, uniqueIds.size()));
            Map<String, Object> body = Map.of("account_ids", batch);

            String rawClaim = executeWithBearer(headers -> {
                HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);
                return restTemplate.postForObject(claimUrl, entity, String.class);
            });
            JsonNode root = parseJsonTree(rawClaim, "Casso grant/claim");

            if (root == null || !root.has("results") || !root.get("results").isArray()) {
                throw new CassoApiException(HttpStatus.BAD_GATEWAY, "INVALID_CLAIM_RESPONSE",
                        "Phản hồi claim token kết nối không hợp lệ từ Casso Open Platform");
            }

            for (JsonNode item : root.get("results")) {
                String acctId = textOrNull(item, "account_id");
                if (acctId == null) {
                    continue;
                }
                boolean ok = item.has("ok") && item.get("ok").asBoolean(false);
                if (ok) {
                    String ptToken = textOrNull(item, "access_token");
                    if (ptToken == null || ptToken.isBlank()) {
                        allResults.put(acctId, new ClaimItemResult(acctId, false, "EMPTY_CONNECTION_TOKEN",
                                "Không nhận được token kết nối từ Casso"));
                    } else {
                        connectionTokens.put(acctId, ptToken);
                        allResults.put(acctId, new ClaimItemResult(acctId, true, null, null));
                    }
                } else {
                    String errCode = textOrNull(item, "error");
                    if (errCode == null) {
                        errCode = "NOT_FOUND";
                    }
                    connectionTokens.remove(acctId);
                    String errMsg = formatVietnameseErrorMessage(errCode, null, acctId, 200);
                    allResults.put(acctId, new ClaimItemResult(acctId, false, errCode, errMsg));
                }
            }
        }
        return allResults;
    }

    public String getConnectionToken(String accountId) {
        if (accountId == null || accountId.isBlank()) {
            throw new CassoApiException(HttpStatus.BAD_REQUEST, "INVALID_ACCOUNT_ID", "Thiếu account_id kết nối");
        }
        String trimmedId = accountId.trim();
        String cached = connectionTokens.get(trimmedId);
        if (cached != null && !cached.isBlank()) {
            return cached;
        }
        Map<String, ClaimItemResult> claimed = claimConnectionTokens(List.of(trimmedId));
        ClaimItemResult res = claimed.get(trimmedId);
        if (res == null) {
            throw new CassoApiException(HttpStatus.NOT_FOUND, "NOT_FOUND",
                    formatVietnameseErrorMessage("NOT_FOUND", null, trimmedId, 404));
        }
        if (!res.ok()) {
            throw new CassoApiException(HttpStatus.BAD_REQUEST, res.errorCode(), res.errorMessage());
        }
        return connectionTokens.get(trimmedId);
    }

    public void evictConnectionToken(String accountId) {
        if (accountId != null) {
            connectionTokens.remove(accountId.trim());
        }
    }

    public FetchedTransactionsResult fetchTransactions(
            String accountId,
            String fromDate,
            String toDate,
            List<String> accountNumbers
    ) {
        String ptToken = getConnectionToken(accountId);
        try {
            return executeFetchTransactionsOnce(accountId, fromDate, toDate, accountNumbers, ptToken);
        } catch (CassoApiException ex) {
            // 400 INVALID_GRANT -> bỏ pt_ của kết nối đó, claim lại riêng nó rồi gọi lại đúng 1 lần
            if ("INVALID_GRANT".equalsIgnoreCase(ex.getErrorCode())) {
                log.info("Received INVALID_GRANT for accountId={}, evicting pt token, reclaiming and retrying once", accountId);
                evictConnectionToken(accountId);
                String freshPt = getConnectionToken(accountId);
                return executeFetchTransactionsOnce(accountId, fromDate, toDate, accountNumbers, freshPt);
            }
            throw ex;
        }
    }

    private FetchedTransactionsResult executeFetchTransactionsOnce(
            String accountId,
            String fromDate,
            String toDate,
            List<String> accountNumbers,
            String ptToken
    ) {
        UriComponentsBuilder builder = UriComponentsBuilder
                .fromUriString(normalizedBaseUrl() + "/transactions/v1/transactions")
                .queryParam("fromDate", fromDate)
                .queryParam("toDate", toDate);

        if (accountNumbers != null && !accountNumbers.isEmpty()) {
            List<String> cleaned = accountNumbers.stream()
                    .filter(Objects::nonNull)
                    .map(String::trim)
                    .filter(s -> !s.isEmpty())
                    .distinct()
                    .limit(MAX_ACCOUNT_NUMBERS_PER_CALL)
                    .toList();
            if (!cleaned.isEmpty()) {
                builder.queryParam("accountNumber", String.join(",", cleaned));
            }
        }

        URI uri = builder.build().encode().toUri();

        String rawTx = executeWithBearerInternal(headers -> {
            headers.set("x-cas-authorization", ptToken);
            HttpEntity<Void> entity = new HttpEntity<>(headers);
            return restTemplate.exchange(uri, HttpMethod.GET, entity, String.class).getBody();
        }, accountId);
        JsonNode root = parseJsonTree(rawTx, "Casso Transactions V3");

        if (root == null) {
            throw new CassoApiException(HttpStatus.BAD_GATEWAY, "EMPTY_RESPONSE",
                    "Không nhận được dữ liệu giao dịch từ Casso Open Platform");
        }

        String warningMessage = null;
        if (root.hasNonNull("error") && root.get("error").isObject()) {
            JsonNode warnNode = root.get("error");
            String warnCode = textOrNull(warnNode, "errorCode");
            String warnUpstreamMsg = textOrNull(warnNode, "errorMessage");
            warningMessage = formatVietnameseErrorMessage(warnCode, warnUpstreamMsg, accountId, 200);
        }

        List<FetchedAccountInfo> parsedAccounts = new ArrayList<>();
        if (root.has("accounts") && root.get("accounts").isArray()) {
            for (JsonNode accNode : root.get("accounts")) {
                String num = textOrNull(accNode, "accountNumber");
                String name = textOrNull(accNode, "accountName");
                if (num != null) {
                    parsedAccounts.add(new FetchedAccountInfo(num, name));
                }
            }
        }

        List<JsonNode> txNodes = new ArrayList<>();
        if (root.has("transactions") && root.get("transactions").isArray()) {
            for (JsonNode txNode : root.get("transactions")) {
                txNodes.add(txNode);
            }
        }

        return new FetchedTransactionsResult(List.copyOf(parsedAccounts), List.copyOf(txNodes), warningMessage);
    }

    // -------------------------------------------------------------------------
    // PayKit Lookup & Deeplink (Preserved from existing integration)
    // -------------------------------------------------------------------------

    private ResponseStatusException mapLegacyUpstreamException(HttpStatusCodeException ex, String fallbackMessage) {
        ParsedUpstreamError parsed = parseErrorResponse(ex.getResponseBodyAsString());
        int statusCode = ex.getStatusCode().value();
        HttpStatus mappedStatus = switch (statusCode) {
            case 400 -> HttpStatus.BAD_REQUEST;
            case 403 -> HttpStatus.FORBIDDEN;
            case 429 -> HttpStatus.TOO_MANY_REQUESTS;
            default -> HttpStatus.BAD_GATEWAY;
        };
        String message = (parsed.upstreamMessage() != null && !parsed.upstreamMessage().isBlank())
                ? fallbackMessage + ": " + parsed.upstreamMessage()
                : fallbackMessage + " (HTTP " + statusCode + ")";
        return new ResponseStatusException(mappedStatus, message);
    }

    private <T> T executeLegacyWithBearer(Function<HttpHeaders, T> call, String fallbackError) {
        boolean hasPrimaryCreds = properties.getAppId() != null && !properties.getAppId().isBlank()
                && properties.getAppSecret() != null && !properties.getAppSecret().isBlank();
        if (!hasPrimaryCreds) {
            return executeLegacyWithTokenProvider(call, false, fallbackError);
        }

        try {
            return executeLegacyWithTokenProvider(call, true, fallbackError);
        } catch (ResponseStatusException primaryEx) {
            // App mới có thể chỉ bật quyền Transactions; fallback về Starter Key cho PayKit/Deeplink khi 403 scope
            if (primaryEx.getStatusCode().value() == 403 && !STARTER_APP_ID.equals(properties.getAppId().trim())) {
                log.info("Primary Casso app lacks scope for Deeplink/PayKit (403); falling back to public starter key");
                return executeLegacyWithTokenProvider(call, false, fallbackError);
            }
            throw primaryEx;
        }
    }

    private <T> T executeLegacyWithTokenProvider(
            Function<HttpHeaders, T> call,
            boolean usePrimary,
            String fallbackError
    ) {
        try {
            String token = usePrimary ? getAccessToken(false) : getStarterAccessToken(false);
            try {
                return call.apply(bearerHeaders(token));
            } catch (HttpClientErrorException.Unauthorized ex) {
                if (usePrimary) {
                    cachedToken.set(null);
                } else {
                    starterCachedToken.set(null);
                }
                String freshToken = usePrimary ? getAccessToken(true) : getStarterAccessToken(true);
                try {
                    return call.apply(bearerHeaders(freshToken));
                } catch (HttpStatusCodeException retryEx) {
                    throw mapLegacyUpstreamException(retryEx, fallbackError);
                }
            } catch (HttpStatusCodeException ex) {
                throw mapLegacyUpstreamException(ex, fallbackError);
            }
        } catch (CassoApiException ex) {
            throw new ResponseStatusException(ex.getHttpStatus(), ex.getMessage(), ex);
        }
    }

    public PaykitLookupData lookupBankAccount(String bin, String accountNumber) {
        if (bin == null || !bin.trim().matches("^\\d{6}$")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mã BIN ngân hàng phải gồm đúng 6 chữ số");
        }
        if (accountNumber == null || !accountNumber.trim().matches("^\\d{6,19}$")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Số tài khoản ngân hàng phải gồm 6–19 chữ số");
        }

        String url = normalizedBaseUrl() + "/paykit/v1/lookup";
        Map<String, Object> body = new HashMap<>();
        body.put("bin", Integer.parseInt(bin.trim()));
        body.put("accountNumber", accountNumber.trim());

        PaykitLookupResponse response = executeLegacyWithBearer(headers -> {
            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);
            return restTemplate.postForObject(url, entity, PaykitLookupResponse.class);
        }, "Lỗi gọi Casso Open Platform");

        if (response == null) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Không nhận được phản hồi từ PayKit Lookup");
        }
        if (!"00".equals(response.getCode())) {
            String desc = response.getDesc() != null ? response.getDesc() : "Không tra cứu được thông tin tài khoản";
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, desc);
        }
        if (response.getData() == null || response.getData().getAccountName() == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy tên chủ tài khoản ngân hàng");
        }
        return response.getData();
    }

    public List<DeeplinkApp> listDeeplinkApps(String os) {
        String normalizedOs = "ios".equalsIgnoreCase(os) ? "ios" : "android";
        String url = normalizedBaseUrl() + "/deeplink/v1/apps?os=" + normalizedOs;

        DeeplinkAppsResponse response = executeLegacyWithBearer(headers -> {
            HttpEntity<Void> entity = new HttpEntity<>(headers);
            return restTemplate.exchange(url, HttpMethod.GET, entity, DeeplinkAppsResponse.class).getBody();
        }, "Lỗi gọi Casso Open Platform");

        if (response == null || response.getFiApps() == null) {
            return Collections.emptyList();
        }
        return response.getFiApps();
    }

    public DeeplinkInfo createDeeplink(String app, String payeeAddress, String payeeName, long amount, String transactionNote, String redirectUrl) {
        if (app == null || app.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng chọn ứng dụng ngân hàng");
        }
        if (amount < 1) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Số tiền thanh toán phải tối thiểu 1 VND");
        }

        String sanitizedNote = (transactionNote == null ? "" : transactionNote)
                .replaceAll("[^A-Za-z0-9 ]", "")
                .trim();

        Map<String, Object> body = new HashMap<>();
        body.put("app", app.trim());
        body.put("payeeAddress", payeeAddress);
        if (payeeName != null && !payeeName.isBlank()) {
            body.put("payeeName", payeeName.trim());
        }
        body.put("amount", amount);
        body.put("transactionNote", sanitizedNote);
        body.put("redirectUrl", redirectUrl);

        String url = normalizedBaseUrl() + "/deeplink/v1/create";
        DeeplinkCreateResponse response = executeLegacyWithBearer(headers -> {
            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);
            return restTemplate.postForObject(url, entity, DeeplinkCreateResponse.class);
        }, "Lỗi gọi Casso Open Platform");

        if (response == null || response.getDeeplink() == null || response.getDeeplink().getDeeplinkUrl() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Không thể tạo liên kết thanh toán Deeplink");
        }
        return response.getDeeplink();
    }

    @Data
    public static class TokenResponse {
        @JsonProperty("access_token")
        private String accessToken;
        @JsonProperty("token_type")
        private String tokenType;
        @JsonProperty("expires_in")
        private long expiresIn;
    }

    @Data
    public static class PaykitLookupResponse {
        private String code;
        private String desc;
        private PaykitLookupData data;
    }

    @Data
    public static class PaykitLookupData {
        private String accountName;
    }

    @Data
    public static class DeeplinkAppsResponse {
        private String requestId;
        private List<DeeplinkApp> fiApps;
    }

    @Data
    public static class DeeplinkApp {
        private String app;
        private String appName;
        private String appLogo;
        private String fiName;
        private Integer autofill;
    }

    @Data
    public static class DeeplinkCreateResponse {
        private String requestId;
        private DeeplinkInfo deeplink;
    }

    @Data
    public static class DeeplinkInfo {
        private String requestToken;
        private String deeplinkUrl;
    }
}
