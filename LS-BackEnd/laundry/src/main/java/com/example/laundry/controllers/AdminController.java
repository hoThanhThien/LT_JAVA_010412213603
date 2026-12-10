package com.example.laundry.controllers;

import com.example.laundry.client.CassoOpenPlatformClient;
import com.example.laundry.dto.*;
import com.example.laundry.models.order.ConsultationStatus;
import com.example.laundry.models.user.StoreOwner;
import com.example.laundry.services.AdminService;
import com.example.laundry.services.BankStatementService;
import com.example.laundry.services.ConsultationService;
import com.example.laundry.services.EmployeeService;
import com.example.laundry.services.LaundryShopService;
import com.example.laundry.services.PaymentService;
import com.example.laundry.utils.ApiResponse;


import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.UUID;

@RestController
@RequestMapping("/admin")
public class AdminController {
    @Autowired
    private AdminService adminService;
    @Autowired
    private EmployeeService employeeService;
    @Autowired
    private LaundryShopService laundryShopService;
    @Autowired
    private ConsultationService consultationService;
    @Autowired
    private PaymentService paymentService;
    @Autowired
    private BankStatementService bankStatementService;
    @Autowired
    private CassoOpenPlatformClient cassoOpenPlatformClient;

    @PostMapping("/storeowner/create")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<StoreOwner>> createStoreOwner(@RequestBody StoreOwnerDTO storeOwnerDTO) {
        ApiResponse<StoreOwner> response = adminService.createStoreOwner(storeOwnerDTO);

        if (response.getData() == null) {
            return ResponseEntity.badRequest().body(response);
        }

        return ResponseEntity.ok(response);
    }

    @PutMapping("/storeowner/update")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<StoreOwnerDTO>> updateStoreOwner(@RequestBody StoreOwnerDTO storeOwnerDTO) {
        ApiResponse<StoreOwnerDTO> response = adminService.updateStoreOwner(storeOwnerDTO);

        if (response.getData() == null) {
            return ResponseEntity.badRequest().body(response);
        }

        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/storeowner/delete")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<String>> deleteStoreOwner(
            @RequestBody(required = false) StoreOwnerDTO storeOwnerDTO,
            @RequestParam(required = false) UUID id,
            @RequestParam(required = false) String email,
            @RequestParam(required = false) String phone,
            @RequestParam(required = false) String username) {
        StoreOwnerDTO effectiveDto = storeOwnerDTO != null ? storeOwnerDTO : new StoreOwnerDTO();
        if (effectiveDto.getId() == null && id != null) {
            effectiveDto.setId(id);
        }
        if ((effectiveDto.getEmail() == null || effectiveDto.getEmail().isBlank()) && email != null) {
            effectiveDto.setEmail(email);
        }
        if ((effectiveDto.getPhone() == null || effectiveDto.getPhone().isBlank()) && phone != null) {
            effectiveDto.setPhone(phone);
        }
        if ((effectiveDto.getUsername() == null || effectiveDto.getUsername().isBlank()) && username != null) {
            effectiveDto.setUsername(username);
        }

        ApiResponse<String> response = adminService.removeStoreOwner(effectiveDto);

        if (response.getData() == null) {
            return ResponseEntity.badRequest().body(response);
        }

        return ResponseEntity.ok(response);
    }

//    @GetMapping("/storeowners")
//    @PreAuthorize("hasRole('ADMIN')")
//    public ResponseEntity<PagedResponse<StoreOwnerDTO>> getAllStoreOwners(
//            @RequestParam(defaultValue = "0") int page,
//            @RequestParam(defaultValue = "10") int size) {
//        return ResponseEntity.ok(adminService.getAllStoreOwners(page, size));
//    }

    @GetMapping("/employees")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PagedResponse<EmployeeDTO>> getAllEmployees(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(employeeService.getAllEmployees(page, size));
    }

    @GetMapping("/storeowners")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PagedResponse<StoreOwnerWithEmployeeDTO>> getAllEmployee(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(adminService.getAllEmployeesBelongToStoreOwner(page, size));
    }

    @GetMapping("/customers")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PagedResponse<CustomerDTO>> getAllCustomers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(adminService.getAllCustomers(page, size));
    }

    @GetMapping("/orders")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PagedResponse<OrderResponse>> getAllOrders(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(adminService.getAllOrders(page, size));
    }

    @GetMapping("/orders/customer/{customerId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PagedResponse<OrderResponse>> getOrdersByCustomer(
            @PathVariable UUID customerId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size) {
        return ResponseEntity.ok(adminService.getOrdersByCustomer(customerId, page, size));
    }

    @GetMapping("/orders/status/{status}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PagedResponse<OrderResponse>> getOrdersByStatus(
            @PathVariable String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(adminService.getOrdersByStatus(status, page, size));
    }

    @GetMapping("/shops")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PagedResponse<LaundryShopDTO>> getAllShops(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(laundryShopService.getAllShops(page, size));
    }

    @GetMapping("/consultations")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PagedResponse<ConsultationResponse>> getAllConsultations(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(consultationService.getAdminConsultations(page, size));
    }

    @PutMapping("/consultations/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ConsultationResponse>> updateConsultationStatus(
            @PathVariable Long id,
            @RequestParam String status) {
        ConsultationStatus targetStatus;
        try {
            targetStatus = ConsultationStatus.valueOf(status.trim().toUpperCase());
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse<>("Trạng thái yêu cầu tư vấn không hợp lệ", null));
        }
        ApiResponse<ConsultationResponse> response = consultationService.updateStatusByAdmin(id, targetStatus);
        if (response.getData() == null) {
            return ResponseEntity.badRequest().body(response);
        }
        return ResponseEntity.ok(response);
    }

    @GetMapping("/payments")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PagedResponse<PaymentRecordDTO>> getAllPayments(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(paymentService.getAdminPayments(page, size));
    }

    @PostMapping("/orders/{orderId}/confirm-payment")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<PaymentRecordDTO>> confirmOrderPayment(
            @PathVariable Long orderId,
            @RequestBody(required = false) PaymentConfirmRequest request) {
        ApiResponse<PaymentRecordDTO> response = paymentService.confirmOrderPayment(orderId, request);
        if (response.getData() == null) {
            return ResponseEntity.badRequest().body(response);
        }
        return ResponseEntity.ok(response);
    }

    @PostMapping("/orders/{orderId}/cancel-payment")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<PaymentRecordDTO>> cancelOrderPayment(
            @PathVariable Long orderId,
            @RequestParam(required = false) String note) {
        ApiResponse<PaymentRecordDTO> response = paymentService.cancelOrderPayment(orderId, note);
        if (response.getData() == null) {
            return ResponseEntity.badRequest().body(response);
        }
        return ResponseEntity.ok(response);
    }

    @PostMapping("/paykit/lookup")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CassoOpenPlatformClient.PaykitLookupData>> lookupBankAccount(
            @RequestBody PaykitLookupRequest request) {
        CassoOpenPlatformClient.PaykitLookupData data = paymentService.lookupBankAccount(
                request != null ? request.getBin() : null,
                request != null ? request.getAccountNumber() : null
        );
        return ResponseEntity.ok(new ApiResponse<>("Tra cứu tài khoản ngân hàng thành công", data));
    }

    @PostMapping("/payments/bank-sync")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<BankSyncRequest.BankSyncResultDTO>> syncBankTransactions(
            @RequestBody(required = false) BankSyncRequest request) {
        if ((request == null || request.getSimulateOrderId() == null)
                && cassoOpenPlatformClient != null
                && !cassoOpenPlatformClient.connections().isEmpty()) {
            return ResponseEntity.ok(bankStatementService.syncRecentIntoOrdersForPaymentConsole());
        }
        return ResponseEntity.ok(paymentService.syncBankTransactionsForAdmin(request));
    }

    @GetMapping("/bank-transactions")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<BankStatementDTOs.QueryResponse>> queryBankStatements(
            @RequestParam(required = false) String accountId,
            @RequestParam(required = false) String fromDate,
            @RequestParam(required = false) String toDate,
            @RequestParam(required = false) String accountNumber) {
        BankStatementDTOs.QueryResponse data = bankStatementService.queryStatements(
                accountId, fromDate, toDate, accountNumber);
        return ResponseEntity.ok(new ApiResponse<>("Lấy dữ liệu sao kê ngân hàng thành công", data));
    }

    @PostMapping("/bank-transactions/sync")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<BankStatementDTOs.SyncResponse>> syncBankStatements(
            @RequestBody(required = false) BankStatementDTOs.SyncRequest request) {
        BankStatementDTOs.SyncResponse data = bankStatementService.syncStatements(request);
        String summaryMsg = "Đã lưu " + data.getTotalInserted() + " giao dịch mới, bỏ qua "
                + data.getTotalSkipped() + " giao dịch đã có";
        return ResponseEntity.ok(new ApiResponse<>(summaryMsg, data));
    }
}