package com.example.laundry.controllers;

import com.example.laundry.client.CassoOpenPlatformClient;
import com.example.laundry.dto.*;
import com.example.laundry.services.BankStatementService;
import com.example.laundry.services.PaymentService;
import com.example.laundry.utils.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RequestMapping("/api/payments")
@RequiredArgsConstructor
@RestController
public class PaymentController {
    private final PaymentService paymentService;
    private final BankStatementService bankStatementService;

    @GetMapping("/info/{orderId}")
    public ResponseEntity<PaymentResponse> getPaymentInfo(
            @PathVariable Long orderId,
            @RequestParam(required = false) String guestToken) {
        PaymentRequest paymentRequest = new PaymentRequest();
        paymentRequest.setOrderId(orderId);
        paymentRequest.setGuestToken(guestToken);

        return ResponseEntity.ok(paymentService.getPaymentInfo(paymentRequest));
    }

    @GetMapping("/status/{orderId}")
    public ResponseEntity<ApiResponse<Object>> checkPaymentStatus(
            @PathVariable Long orderId,
            @RequestParam(required = false) String guestToken) {
        return ResponseEntity.ok(paymentService.checkPaymentStatus(orderId, guestToken));
    }

    @PostMapping("/verify/{orderId}")
    public ResponseEntity<ApiResponse<Object>> verifyPaymentNow(
            @PathVariable Long orderId,
            @RequestParam(required = false) String guestToken) {
        ApiResponse<Object> initial = paymentService.checkPaymentStatus(orderId, guestToken);
        if (initial.getData() instanceof java.util.Map<?, ?> dataMap
                && com.example.laundry.models.order.PaymentStatus.PENDING.equals(dataMap.get("paymentStatus"))) {
            bankStatementService.pollPendingOrdersWithTransactionsV3();
            return ResponseEntity.ok(paymentService.checkPaymentStatus(orderId, guestToken));
        }
        return ResponseEntity.ok(initial);
    }

    @GetMapping("/deeplink/apps")
    public ResponseEntity<ApiResponse<List<CassoOpenPlatformClient.DeeplinkApp>>> getDeeplinkApps(
            @RequestParam(defaultValue = "android") String os) {
        List<CassoOpenPlatformClient.DeeplinkApp> apps = paymentService.getDeeplinkApps(os);
        return ResponseEntity.ok(new ApiResponse<>("Lấy danh sách app ngân hàng thành công", apps));
    }

    @PostMapping("/deeplink/create")
    public ResponseEntity<ApiResponse<CassoOpenPlatformClient.DeeplinkInfo>> createDeeplink(
            @RequestBody DeeplinkCreateDTO request) {
        CassoOpenPlatformClient.DeeplinkInfo info = paymentService.createOrderDeeplink(request);
        return ResponseEntity.ok(new ApiResponse<>("Tạo liên kết thanh toán ngân hàng thành công", info));
    }

    @PostMapping("/{orderId}/confirm")
    @PreAuthorize("hasAnyRole('ADMIN', 'STOREOWNER', 'EMPLOYEE')")
    public ResponseEntity<ApiResponse<PaymentRecordDTO>> confirmOrderPayment(
            @PathVariable Long orderId,
            @RequestBody(required = false) PaymentConfirmRequest request) {
        ApiResponse<PaymentRecordDTO> response = paymentService.confirmOrderPayment(orderId, request);
        if (response.getData() == null) {
            return ResponseEntity.badRequest().body(response);
        }
        return ResponseEntity.ok(response);
    }
}