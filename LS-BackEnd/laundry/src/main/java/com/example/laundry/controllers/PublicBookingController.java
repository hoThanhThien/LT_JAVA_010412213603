package com.example.laundry.controllers;

import com.example.laundry.dto.ConsultationRequestDTO;
import com.example.laundry.dto.ConsultationResponse;
import com.example.laundry.dto.OrderDTO;
import com.example.laundry.dto.OrderResponse;
import com.example.laundry.models.user.Customer;
import com.example.laundry.repository.CustomerRepository;
import com.example.laundry.security.SecurityUtils;
import com.example.laundry.services.ConsultationService;
import com.example.laundry.services.CustomerService;
import com.example.laundry.utils.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/public")
@RequiredArgsConstructor
public class PublicBookingController {

    private final ConsultationService consultationService;
    private final CustomerService customerService;
    private final CustomerRepository customerRepository;

    private boolean isAuthenticated() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        return authentication != null
                && authentication.isAuthenticated()
                && !"anonymousUser".equals(authentication.getName());
    }

    private boolean hasCustomerAuthority() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (!isAuthenticated()) {
            return false;
        }
        return authentication.getAuthorities().stream()
                .anyMatch(a -> "ROLE_CUSTOMER".equals(a.getAuthority()));
    }

    private Customer resolveOptionalCustomer() {
        if (!hasCustomerAuthority()) {
            return null;
        }
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        return SecurityUtils.resolveCurrentUser(
                authentication,
                customerRepository::findById,
                customerRepository::findByUsername
        );
    }

    @PostMapping("/consultations")
    public ResponseEntity<ApiResponse<ConsultationResponse>> createConsultation(
            @RequestBody(required = false) ConsultationRequestDTO dto) {
        Customer customer = resolveOptionalCustomer();
        ApiResponse<ConsultationResponse> response = consultationService.createConsultation(customer, dto);
        if (response.getData() == null) {
            return ResponseEntity.badRequest().body(response);
        }
        return ResponseEntity.ok(response);
    }

    @PostMapping("/orders/create")
    public ResponseEntity<ApiResponse<OrderResponse>> createPublicOrder(@RequestBody OrderDTO orderDTO) {
        if (isAuthenticated()) {
            if (!hasCustomerAuthority()) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(new ApiResponse<>("Chỉ tài khoản Khách hàng hoặc Khách vãng lai mới có thể đặt lịch dịch vụ.", null));
            }
            Customer customer = resolveOptionalCustomer();
            if (customer == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(new ApiResponse<>("Không tìm thấy thông tin khách hàng", null));
            }
            ApiResponse<OrderResponse> response = customerService.bookService(customer, orderDTO);
            if (response.getData() == null) {
                return ResponseEntity.badRequest().body(response);
            }
            return ResponseEntity.ok(response);
        }

        ApiResponse<OrderResponse> response = customerService.bookGuestService(orderDTO);
        if (response.getData() == null) {
            return ResponseEntity.badRequest().body(response);
        }
        return ResponseEntity.ok(response);
    }
}
