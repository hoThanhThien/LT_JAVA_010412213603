package com.example.laundry.controllers;

import com.example.laundry.dto.PaymentRequest;
import com.example.laundry.dto.PaymentResponse;
import com.example.laundry.services.PaymentService;
import com.example.laundry.utils.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RequestMapping("/api/payments")
@RequiredArgsConstructor
@RestController
public class PaymentController {
    private final PaymentService paymentService;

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

//    @GetMapping("/verify/{orderId}")
//    public ResponseEntity<ApiResponse<Object>> verifyPayment(@PathVariable Long orderId) {
//        return ResponseEntity.ok(paymentService.verifyPaymentFromBank(orderId));
//    }
}