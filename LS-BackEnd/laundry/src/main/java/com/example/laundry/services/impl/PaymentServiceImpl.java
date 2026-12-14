package com.example.laundry.services.impl;

import com.example.laundry.client.CassoClient;
import com.example.laundry.client.CassoOpenPlatformClient;
import com.example.laundry.dto.*;
import com.example.laundry.models.order.Order;
import com.example.laundry.models.order.Payment;
import com.example.laundry.models.order.PaymentStatus;
import com.example.laundry.models.shop.LaundryShop;
import com.example.laundry.models.user.Employee;
import com.example.laundry.models.user.Roles;
import com.example.laundry.models.user.StoreOwner;
import com.example.laundry.models.user.User;
import com.example.laundry.repository.*;
import com.example.laundry.security.SecurityUtils;
import com.example.laundry.services.PaymentService;
import com.example.laundry.utils.ApiResponse;
import com.example.laundry.utils.PaginationUtils;
import com.example.laundry.utils.VietQRCode;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.util.*;
import java.util.regex.Pattern;

@Slf4j
@Service
public class PaymentServiceImpl implements PaymentService {
    private static final int POLL_PAGE_SIZE = 50;
    private static final int MAX_POLL_PAGES = 5;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EmployeeRepository employeeRepository;

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private LaundryShopRepository laundryShopRepository;

    @Autowired(required = false)
    private CassoOpenPlatformClient cassoOpenPlatformClient;

    @Autowired
    private org.springframework.transaction.support.TransactionTemplate transactionTemplate;

    private final OrderRepository orderRepository;
    private final CassoClient cassoClient;
    private final VietQRCode vietQRCode;

    public PaymentServiceImpl(OrderRepository orderRepository, CassoClient cassoClient, VietQRCode vietQRCode) {
        this.orderRepository = orderRepository;
        this.cassoClient = cassoClient;
        this.vietQRCode = vietQRCode;
    }

    @Value("${account-holder}")
    private String accountHolder;

    @Value("${account-number}")
    private String accountNumber;

    @Value("${casso.api-key:}")
    private String cassoApiKey;

    @Value("${bank.name:MB Bank}")
    private String bankName;

    @Value("${bank.code:MB}")
    private String bankCode;

    @Value("${bank.bin:970422}")
    private String bankBin;

    @Value("${bank.deeplink-code:mb}")
    private String bankDeeplinkCode;

    private boolean isValidGuestToken(Order order, String guestToken) {
        if (order == null || order.getCustomer() != null
                || order.getGuestToken() == null || order.getGuestToken().isBlank()
                || guestToken == null || guestToken.isBlank()) {
            return false;
        }
        return MessageDigest.isEqual(
                guestToken.trim().getBytes(StandardCharsets.UTF_8),
                order.getGuestToken().getBytes(StandardCharsets.UTF_8)
        );
    }

    private void verifyOrderAccess(Order order, String guestToken) {
        if (isValidGuestToken(order, guestToken)) {
            return;
        }

        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()
                || "anonymousUser".equals(authentication.getName())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Yêu cầu đăng nhập");
        }

        boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
        if (isAdmin) {
            return;
        }

        User currentUser = SecurityUtils.resolveCurrentUser(authentication, userRepository::findById,
                userRepository::findByUsername);
        if (currentUser == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Không tìm thấy thông tin người dùng");
        }

        if (currentUser.getRoles() == Roles.Customer) {
            if (order.getCustomer() == null || !order.getCustomer().getId().equals(currentUser.getId())) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                        "Bạn không có quyền truy cập thanh toán của đơn hàng này");
            }
            return;
        }

        if (currentUser.getRoles() == Roles.StoreOwner) {
            if (order.getLaundryShop() == null || order.getLaundryShop().getStoreOwner() == null
                    || !order.getLaundryShop().getStoreOwner().getId().equals(currentUser.getId())) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                        "Bạn không có quyền truy cập thanh toán của cửa hàng khác");
            }
            return;
        }

        if (currentUser.getRoles() == Roles.Employee) {
            Employee employee = employeeRepository.findById(currentUser.getId()).orElse(null);
            if (employee == null || employee.getShop() == null || order.getLaundryShop() == null
                    || !employee.getShop().getId().equals(order.getLaundryShop().getId())) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                        "Bạn không có quyền truy cập thanh toán của cửa hàng khác");
            }
            return;
        }

        throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Không có quyền truy cập");
    }

    @Override
    public PaymentResponse getPaymentInfo(PaymentRequest paymentRequest) {
        if (paymentRequest.getOrderId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Thiếu orderId");
        }
        Order order = orderRepository.findById(paymentRequest.getOrderId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy đơn hàng!!!"));

        verifyOrderAccess(order, paymentRequest.getGuestToken());

        // Tạo mã qr
        String transferContent = "LAUNDRY" + order.getId();
        String totalAmount = order.getTotalAmount().toString();
        String qrCode = vietQRCode.generateQRCode(bankCode, accountNumber, totalAmount, transferContent, accountHolder);
        Payment payment = paymentRepository.findByOrderId(order.getId()).orElse(null);

        return PaymentResponse.builder()
                .orderId(order.getId())
                .totalAmount(order.getTotalAmount())
                .accountHolder(accountHolder)
                .bankName(bankName)
                .bankBin(bankBin)
                .bankDeeplinkCode(bankDeeplinkCode)
                .accountNumber(accountNumber)
                .transferContent(transferContent)
                .paymentStatus(order.getPaymentStatus().toString())
                .paymentMethod(payment != null ? payment.getPaymentMethod() : null)
                .confirmedBy(payment != null ? payment.getConfirmedBy() : null)
                .note(payment != null ? payment.getNote() : null)
                .paymentDate(payment != null ? payment.getPaymentDate() : null)
                .qrCode(qrCode)
                .build();
    }

    @Override
    public ApiResponse<Object> checkPaymentStatus(Long orderId) {
        return checkPaymentStatus(orderId, null);
    }

    @Override
    public ApiResponse<Object> checkPaymentStatus(Long orderId, String guestToken) {
        Optional<Order> orderOptional = orderRepository.findById(orderId);

        if (orderOptional.isEmpty()) {
            return new ApiResponse<>("Không tìm thấy đơn hàng với id: " + orderId);
        }

        Order order = orderOptional.get();
        verifyOrderAccess(order, guestToken);

        return new ApiResponse<>("Lấy trạng thái thanh toán thành công", createPaymentStatusResponse(order));
    }

    @Override
    public void pollBankTransactions() {
        if (cassoApiKey == null || cassoApiKey.isBlank()) {
            log.debug("Skipping bank transaction polling because casso.api-key is not configured");
            return;
        }

        List<Order> pendingOrders = orderRepository.findByPaymentStatus(PaymentStatus.PENDING);

        if (pendingOrders.isEmpty()) {
            log.debug("No pending orders to check");
            return;
        }

        // Gọi API Casso NGOÀI database transaction để tránh giữ lock/connection lâu
        List<CassoClient.CassoTransaction> transactions = fetchRecentTransactions();
        if (transactions.isEmpty()) {
            return;
        }
        log.info("Fetched {} transactions from Casso API", transactions.size());

        java.util.Set<String> claimedTransactionIds = new java.util.HashSet<>();

        for (Order order : pendingOrders) {
            String transferContent = "LAUNDRY" + order.getId();
            Double requiredAmount = order.getTotalAmount();

            boolean found = false;
            for (CassoClient.CassoTransaction transaction : transactions) {
                if (!isMatchingTransaction(transaction, transferContent, requiredAmount)) {
                    continue;
                }

                String externalTxId = extractExternalTransactionId(transaction);
                if (externalTxId != null
                        && (claimedTransactionIds.contains(externalTxId)
                        || paymentRepository.existsByExternalTransactionId(externalTxId))) {
                    log.debug("Skipping already used externalTransactionId={} for order={}", externalTxId, order.getId());
                    continue;
                }

                Boolean settled = transactionTemplate.execute(status ->
                        settleOrderPayment(order, externalTxId, "VIETQR_BANK_TRANSFER", "Casso Auto Sync", null));
                if (Boolean.TRUE.equals(settled)) {
                    if (externalTxId != null) {
                        claimedTransactionIds.add(externalTxId);
                    }
                    log.info("Reconciled payment for orderId={} externalTxId={}", order.getId(), externalTxId);
                    found = true;
                    break;
                }
            }

            if (!found) {
                log.debug("No matching transaction found for order: {}", order.getId());
            }
        }
    }

    private boolean settleOrderPayment(Order order, String externalTxId, String paymentMethod, String confirmedBy, String note) {
        if (externalTxId != null && !externalTxId.isBlank() && paymentRepository.existsByExternalTransactionId(externalTxId.trim())) {
            return false;
        }
        String normalizedTxId = (externalTxId != null && !externalTxId.isBlank()) ? externalTxId.trim() : null;
        java.util.Date now = new java.util.Date();
        int updated = orderRepository.updatePaymentStatusIfMatches(
                order.getId(),
                PaymentStatus.PENDING,
                PaymentStatus.PAID,
                now
        );
        if (updated != 1) {
            return false;
        }

        Payment payment = paymentRepository.findByOrderId(order.getId())
                .orElseGet(Payment::new);
        payment.setOrder(orderRepository.getReferenceById(order.getId()));
        payment.setPaymentMethod(paymentMethod);
        payment.setAmount(order.getTotalAmount() != null ? order.getTotalAmount() : 0.0);
        payment.setStatus(PaymentStatus.PAID.name());
        payment.setExternalTransactionId(normalizedTxId);
        payment.setConfirmedBy(confirmedBy);
        payment.setNote(note);
        payment.setPaymentDate(now);
        paymentRepository.save(payment);
        return true;
    }

    @Override
    public List<CassoOpenPlatformClient.DeeplinkApp> getDeeplinkApps(String os) {
        if (cassoOpenPlatformClient == null) {
            return List.of();
        }
        return cassoOpenPlatformClient.listDeeplinkApps(os);
    }

    @Override
    public CassoOpenPlatformClient.DeeplinkInfo createOrderDeeplink(DeeplinkCreateDTO request) {
        if (request == null || request.getOrderId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Thiếu mã đơn hàng");
        }
        if (cassoOpenPlatformClient == null) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Casso Open Platform chưa sẵn sàng");
        }
        Order order = orderRepository.findById(request.getOrderId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy đơn hàng"));

        verifyOrderAccess(order, request.getGuestToken());

        if (order.getPaymentStatus() != PaymentStatus.PENDING) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Đơn hàng này không ở trạng thái chờ thanh toán");
        }

        long amount = order.getTotalAmount() != null ? Math.max(1L, Math.round(order.getTotalAmount())) : 1L;
        String transferContent = "LAUNDRY" + order.getId();
        String payeeAddress = accountNumber + "@" + bankDeeplinkCode;
        String redirectUrl = (request.getRedirectUrl() != null && !request.getRedirectUrl().isBlank())
                ? request.getRedirectUrl().trim()
                : "http://localhost:3000/thanh-toan?orderId=" + order.getId();

        return cassoOpenPlatformClient.createDeeplink(
                request.getApp(),
                payeeAddress,
                accountHolder,
                amount,
                transferContent,
                redirectUrl
        );
    }

    @Override
    public CassoOpenPlatformClient.PaykitLookupData lookupBankAccount(String bin, String accountNumber) {
        if (cassoOpenPlatformClient == null) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Casso Open Platform chưa sẵn sàng");
        }
        return cassoOpenPlatformClient.lookupBankAccount(bin, accountNumber);
    }

    private record StaffActor(Roles role, String username) {}

    private StaffActor requireStaffAccessForOrder(Order order) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()
                || "anonymousUser".equals(authentication.getName())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Yêu cầu đăng nhập");
        }

        boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
        User currentUser = SecurityUtils.resolveCurrentUser(authentication, userRepository::findById, userRepository::findByUsername);
        if (isAdmin) {
            String adminName = currentUser != null && currentUser.getUsername() != null && !currentUser.getUsername().isBlank()
                    ? currentUser.getUsername()
                    : "Admin";
            return new StaffActor(Roles.Admin, adminName);
        }

        if (currentUser == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Không tìm thấy thông tin người dùng");
        }

        if (currentUser.getRoles() == Roles.StoreOwner) {
            if (order.getLaundryShop() == null || order.getLaundryShop().getStoreOwner() == null
                    || !order.getLaundryShop().getStoreOwner().getId().equals(currentUser.getId())) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Bạn không có quyền thao tác đơn hàng của cửa hàng khác");
            }
            return new StaffActor(Roles.StoreOwner, currentUser.getUsername());
        }

        if (currentUser.getRoles() == Roles.Employee) {
            Employee employee = employeeRepository.findById(currentUser.getId()).orElse(null);
            if (employee == null || employee.getShop() == null || order.getLaundryShop() == null
                    || !employee.getShop().getId().equals(order.getLaundryShop().getId())) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Bạn không có quyền thao tác đơn hàng của cửa hàng khác");
            }
            return new StaffActor(Roles.Employee, currentUser.getUsername());
        }

        throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Chỉ Admin, Chủ cửa hàng hoặc Nhân viên mới có quyền xác nhận thanh toán");
    }

    private String formatActorLabel(StaffActor actor) {
        if (actor == null) return "Hệ thống";
        String rolePrefix = switch (actor.role()) {
            case Admin -> "Quản trị viên";
            case StoreOwner -> "Chủ cửa hàng";
            case Employee -> "Nhân viên";
            default -> "Hệ thống";
        };
        String name = (actor.username() != null && !actor.username().isBlank()) ? actor.username() : "N/A";
        return rolePrefix + " • " + name;
    }

    @Override
    public ApiResponse<PaymentRecordDTO> confirmOrderPayment(Long orderId, PaymentConfirmRequest request) {
        if (orderId == null) {
            return new ApiResponse<>("Thiếu mã đơn hàng", null);
        }
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy đơn hàng"));

        StaffActor actor = requireStaffAccessForOrder(order);

        if (order.getPaymentStatus() == PaymentStatus.PAID) {
            return new ApiResponse<>("Đơn hàng này đã được thanh toán trước đó", null);
        }
        if (order.getPaymentStatus() == PaymentStatus.CANCELLED) {
            return new ApiResponse<>("Đơn hàng đã bị hủy thanh toán", null);
        }

        String requestedMethod = request != null && request.getPaymentMethod() != null
                ? request.getPaymentMethod().trim().toUpperCase(Locale.ROOT)
                : "CASH";
        String method = switch (requestedMethod) {
            case "CASH", "TIEN_MAT" -> "CASH";
            case "VIETQR_BANK_TRANSFER", "BANK_TRANSFER", "VIETQR", "CHUYEN_KHOAN" -> "VIETQR_BANK_TRANSFER";
            case "CASSO_DEEPLINK" -> "CASSO_DEEPLINK";
            default -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Phương thức thanh toán không hợp lệ (chấp nhận CASH hoặc VIETQR_BANK_TRANSFER)");
        };

        String txId = (request != null && request.getExternalTransactionId() != null && !request.getExternalTransactionId().isBlank())
                ? request.getExternalTransactionId().trim()
                : null;
        if (txId != null && paymentRepository.existsByExternalTransactionId(txId)) {
            return new ApiResponse<>("Mã giao dịch tham chiếu đã được sử dụng cho một đơn hàng khác", null);
        }

        String note = (request != null && request.getNote() != null && !request.getNote().isBlank())
                ? request.getNote().trim()
                : ("CASH".equals(method) ? "Thu tiền mặt trực tiếp" : "Xác nhận chuyển khoản thủ công");
        if (note.length() > 255) {
            note = note.substring(0, 255);
        }

        String confirmedBy = formatActorLabel(actor);
        String finalNote = note;
        Boolean settled = transactionTemplate.execute(status ->
                settleOrderPayment(order, txId, method, confirmedBy, finalNote));

        if (!Boolean.TRUE.equals(settled)) {
            return new ApiResponse<>("Không thể xác nhận thanh toán (đơn hàng có thể vừa được cập nhật)", null);
        }

        Payment saved = paymentRepository.findByOrderId(orderId)
                .orElseThrow(() -> new IllegalStateException("Payment record missing after settlement"));
        return new ApiResponse<>("Xác nhận thanh toán thành công", PaymentRecordDTO.from(saved));
    }

    @Override
    public ApiResponse<PaymentRecordDTO> cancelOrderPayment(Long orderId, String note) {
        if (orderId == null) {
            return new ApiResponse<>("Thiếu mã đơn hàng", null);
        }
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy đơn hàng"));

        StaffActor actor = requireStaffAccessForOrder(order);
        if (actor.role() == Roles.Employee) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Nhân viên không có quyền hủy thanh toán");
        }
        if (order.getPaymentStatus() == PaymentStatus.PAID) {
            return new ApiResponse<>("Không thể hủy đơn đã thanh toán", null);
        }
        if (order.getPaymentStatus() == PaymentStatus.CANCELLED) {
            return new ApiResponse<>("Đơn hàng đã ở trạng thái hủy thanh toán", null);
        }

        String actorLabel = formatActorLabel(actor);
        String cancelNote = (note != null && !note.isBlank()) ? note.trim() : "Hủy yêu cầu thanh toán";
        Payment saved = transactionTemplate.execute(status -> {
            java.util.Date now = new java.util.Date();
            int updated = orderRepository.updatePaymentStatusIfMatches(
                    order.getId(), PaymentStatus.PENDING, PaymentStatus.CANCELLED, now);
            if (updated != 1) {
                return null;
            }
            Payment payment = paymentRepository.findByOrderId(order.getId()).orElseGet(Payment::new);
            payment.setOrder(orderRepository.getReferenceById(order.getId()));
            payment.setPaymentMethod(payment.getPaymentMethod() != null ? payment.getPaymentMethod() : "NONE");
            payment.setAmount(order.getTotalAmount() != null ? order.getTotalAmount() : 0.0);
            payment.setStatus(PaymentStatus.CANCELLED.name());
            payment.setConfirmedBy(actorLabel);
            payment.setNote(cancelNote.length() > 255 ? cancelNote.substring(0, 255) : cancelNote);
            payment.setPaymentDate(now);
            return paymentRepository.save(payment);
        });

        if (saved == null) {
            return new ApiResponse<>("Không thể hủy thanh toán lúc này", null);
        }
        return new ApiResponse<>("Đã hủy trạng thái thanh toán đơn hàng", PaymentRecordDTO.from(saved));
    }

    @Override
    public PagedResponse<PaymentRecordDTO> getAdminPayments(int page, int size) {
        Pageable pageable = PaginationUtils.of(page, size, Sort.by("paymentDate").descending());
        Page<Payment> paymentPage = paymentRepository.findAll(pageable);
        return buildPagedPaymentResponse(paymentPage, "Lấy danh sách thanh toán thành công");
    }

    @Override
    public PagedResponse<PaymentRecordDTO> getStoreOwnerPayments(StoreOwner storeOwner, int page, int size) {
        LaundryShop shop = laundryShopRepository.findByStoreOwner(storeOwner);
        if (shop == null) {
            return new PagedResponse<>("Bạn chưa có cửa hàng", null);
        }
        Pageable pageable = PaginationUtils.of(page, size, Sort.by("paymentDate").descending());
        Page<Payment> paymentPage = paymentRepository.findByOrder_LaundryShop(shop, pageable);
        return buildPagedPaymentResponse(paymentPage, "Lấy danh sách thanh toán cửa hàng thành công");
    }

    private PagedResponse<PaymentRecordDTO> buildPagedPaymentResponse(Page<Payment> paymentPage, String message) {
        List<PaymentRecordDTO> items = paymentPage.getContent().stream()
                .map(PaymentRecordDTO::from)
                .toList();
        Meta<PaymentRecordDTO> meta = new Meta<>(
                paymentPage.getNumber() + 1,
                paymentPage.getSize(),
                paymentPage.getTotalElements(),
                paymentPage.getTotalPages()
        );
        return new PagedResponse<>(message, new PagedData<>(meta, items));
    }

    @Override
    public ApiResponse<BankSyncRequest.BankSyncResultDTO> syncBankTransactionsForAdmin(BankSyncRequest request) {
        List<Order> pendingOrders = orderRepository.findByPaymentStatus(PaymentStatus.PENDING);
        if (pendingOrders.isEmpty()) {
            return new ApiResponse<>("Không có đơn hàng nào đang chờ thanh toán",
                    new BankSyncRequest.BankSyncResultDTO("NONE", 0, 0, List.of(), "Không có đơn chờ thanh toán"));
        }

        List<CassoClient.CassoTransaction> transactions;
        String source;
        if (request != null && request.getSimulateOrderId() != null) {
            Order target = orderRepository.findById(request.getSimulateOrderId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy đơn hàng #" + request.getSimulateOrderId()));
            CassoClient.CassoTransaction simTx = new CassoClient.CassoTransaction();
            String txId = (request.getTransactionId() != null && !request.getTransactionId().isBlank())
                    ? request.getTransactionId().trim()
                    : "BANK-SYNC-" + target.getId() + "-" + System.currentTimeMillis();
            simTx.setTransactionId(txId);
            simTx.setAmount(request.getAmount() != null ? request.getAmount() : target.getTotalAmount());
            simTx.setDescription((request.getDescription() != null && !request.getDescription().isBlank())
                    ? request.getDescription().trim()
                    : ("CK LAUNDRY" + target.getId()));
            simTx.setTransactionTime(LocalDateTime.now());
            transactions = List.of(simTx);
            source = "BANK_SYNC_CASSETTE";
        } else {
            if (cassoApiKey == null || cassoApiKey.isBlank()) {
                return new ApiResponse<>("Chưa cấu hình CASSO_API_KEY đồng bộ giao dịch cũ; có thể truyền đơn mô phỏng Bank Sync để kiểm thử đối soát.",
                        new BankSyncRequest.BankSyncResultDTO("UNCONFIGURED", 0, 0, List.of(), "Chưa cấu hình Casso Bank Sync"));
            }
            try {
                transactions = fetchRecentTransactions();
                source = "CASSO_API";
            } catch (Exception ex) {
                return new ApiResponse<>("Không thể lấy sao kê từ Casso lúc này: " + ex.getMessage(),
                        new BankSyncRequest.BankSyncResultDTO("ERROR", 0, 0, List.of(), ex.getMessage()));
            }
        }

        Set<String> claimedTxIds = new HashSet<>();
        List<Long> settledOrderIds = new ArrayList<>();
        for (Order order : pendingOrders) {
            String transferContent = "LAUNDRY" + order.getId();
            for (CassoClient.CassoTransaction tx : transactions) {
                if (!isMatchingTransaction(tx, transferContent, order.getTotalAmount())) {
                    continue;
                }
                String externalTxId = extractExternalTransactionId(tx);
                if (externalTxId != null && (claimedTxIds.contains(externalTxId)
                        || paymentRepository.existsByExternalTransactionId(externalTxId))) {
                    continue;
                }
                String confirmNote = "Đối soát Bank Sync (" + source + ")";
                Boolean settled = transactionTemplate.execute(status ->
                        settleOrderPayment(order, externalTxId, "VIETQR_BANK_TRANSFER", "Bank Sync (Admin)", confirmNote));
                if (Boolean.TRUE.equals(settled)) {
                    if (externalTxId != null) {
                        claimedTxIds.add(externalTxId);
                    }
                    settledOrderIds.add(order.getId());
                    break;
                }
            }
        }

        String msg = settledOrderIds.isEmpty()
                ? "Đã quét " + transactions.size() + " giao dịch, chưa có giao dịch khớp đơn chờ thanh toán"
                : "Đối soát thành công " + settledOrderIds.size() + " đơn hàng";
        return new ApiResponse<>(msg, new BankSyncRequest.BankSyncResultDTO(
                source, transactions.size(), settledOrderIds.size(), settledOrderIds, msg));
    }

    private String extractExternalTransactionId(CassoClient.CassoTransaction transaction) {
        if (transaction == null) {
            return null;
        }
        if (transaction.getTransactionId() != null && !transaction.getTransactionId().isBlank()) {
            return transaction.getTransactionId().trim();
        }
        if (transaction.getId() != null && !transaction.getId().isBlank()) {
            return transaction.getId().trim();
        }
        return null;
    }

    private List<CassoClient.CassoTransaction> fetchRecentTransactions() {
        List<CassoClient.CassoTransaction> allTransactions = new ArrayList<>();
        for (int page = 1; page <= MAX_POLL_PAGES; page++) {
            CassoClient.CassoTransactionResponse response = cassoClient.getTransactions(page, POLL_PAGE_SIZE);
            if (response == null || response.getData() == null || response.getData().getRecords() == null) {
                if (page == 1) {
                    log.warn("Failed to get transactions from Casso API");
                }
                break;
            }
            List<CassoClient.CassoTransaction> records = response.getData().getRecords();
            if (records.isEmpty()) {
                break;
            }
            allTransactions.addAll(records);
            if (records.size() < POLL_PAGE_SIZE) {
                break;
            }
        }
        return allTransactions;
    }

    private boolean matchesTransferCodeAndAmount(
            String description,
            Double amount,
            String transferContent,
            Double requiredAmount
    ) {
        if (description == null || transferContent == null || transferContent.isBlank()
                || requiredAmount == null || amount == null) {
            return false;
        }

        // Kiểm tra mã đơn hàng với ranh giới chữ-số chặt ở cả hai đầu (tránh LAUNDRY1 khớp LAUNDRY10 hoặc LAUNDRY1A)
        Pattern codePattern = Pattern.compile("(?i)(?<![a-z0-9])" + Pattern.quote(transferContent.trim()) + "(?![a-z0-9])");
        if (!codePattern.matcher(description).find()) {
            return false;
        }

        // Kiểm tra số tiền bằng BigDecimal để tránh sai số dấu phẩy động
        java.math.BigDecimal paidAmount = java.math.BigDecimal.valueOf(amount)
                .setScale(2, java.math.RoundingMode.HALF_UP);
        java.math.BigDecimal expectedAmount = java.math.BigDecimal.valueOf(requiredAmount)
                .setScale(2, java.math.RoundingMode.HALF_UP);
        return paidAmount.compareTo(expectedAmount) >= 0;
    }

    private boolean isMatchingTransaction(CassoClient.CassoTransaction transaction, String transferContent,
            Double requiredAmount) {
        if (transaction == null || !matchesTransferCodeAndAmount(
                transaction.getDescription(), transaction.getAmount(), transferContent, requiredAmount)) {
            return false;
        }

        // Kiểm tra transaction gần đây (dưới 24 hours)
        if (transaction.getTransactionTime() == null ||
                transaction.getTransactionTime().isBefore(LocalDateTime.now().minusHours(24))) {
            log.debug("Ignoring stale or timestamp-less transaction: {}", transaction.getDescription());
            return false;
        }

        return true;
    }

    @Override
    public List<Long> reconcileCreditTransactions(
            List<CreditTransactionCandidate> candidates,
            String paymentMethod,
            String confirmedBy,
            String note
    ) {
        if (candidates == null || candidates.isEmpty()) {
            return List.of();
        }
        List<Order> pendingOrders = orderRepository.findByPaymentStatus(PaymentStatus.PENDING);
        if (pendingOrders.isEmpty()) {
            return List.of();
        }

        Set<String> claimedTxIds = new HashSet<>();
        List<Long> settledOrderIds = new ArrayList<>();
        java.time.ZoneId vnZone = java.time.ZoneId.of("Asia/Ho_Chi_Minh");

        for (Order order : pendingOrders) {
            String transferContent = "LAUNDRY" + order.getId();
            String orderMinDateVn = order.getCreatedAt() != null
                    ? order.getCreatedAt().toInstant().atZone(vnZone).toLocalDate().minusDays(1).toString()
                    : null;

            for (CreditTransactionCandidate tx : candidates) {
                if (tx == null || tx.amount() == null || tx.amount() <= 0) {
                    continue;
                }
                if (!matchesTransferCodeAndAmount(tx.description(), tx.amount(), transferContent, order.getTotalAmount())) {
                    continue;
                }
                if (orderMinDateVn != null && tx.transactionDate() != null
                        && !tx.transactionDate().isBlank()
                        && tx.transactionDate().compareTo(orderMinDateVn) < 0) {
                    continue;
                }

                String externalTxId = (tx.externalTransactionId() != null && !tx.externalTransactionId().isBlank())
                        ? tx.externalTransactionId().trim()
                        : null;
                if (externalTxId != null && (claimedTxIds.contains(externalTxId)
                        || paymentRepository.existsByExternalTransactionId(externalTxId))) {
                    continue;
                }

                Boolean settled = transactionTemplate.execute(status ->
                        settleOrderPayment(order, externalTxId, paymentMethod, confirmedBy, note));
                if (Boolean.TRUE.equals(settled)) {
                    if (externalTxId != null) {
                        claimedTxIds.add(externalTxId);
                    }
                    settledOrderIds.add(order.getId());
                    break;
                }
            }
        }
        return settledOrderIds;
    }

    private Map<String, Object> createPaymentStatusResponse(Order order) {
        Map<String, Object> response = new HashMap<>();
        response.put("orderId", order.getId());
        response.put("totalAmount", order.getTotalAmount());
        response.put("orderStatus", order.getOrderStatus());
        response.put("paymentStatus", order.getPaymentStatus());
        response.put("createdAt", order.getCreatedAt());

        return response;
    }
}
