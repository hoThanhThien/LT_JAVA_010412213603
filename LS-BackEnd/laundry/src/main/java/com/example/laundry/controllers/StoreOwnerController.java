package com.example.laundry.controllers;

import com.example.laundry.client.CassoOpenPlatformClient;
import com.example.laundry.dto.*;
import com.example.laundry.models.order.ConsultationStatus;
import com.example.laundry.models.user.StoreOwner;
import com.example.laundry.repository.StoreOwnerRepository;
import com.example.laundry.security.SecurityUtils;
import com.example.laundry.services.ConsultationService;
import com.example.laundry.services.EmployeeService;
import com.example.laundry.services.PaymentService;
import com.example.laundry.services.StoreOwnerService;
import com.example.laundry.utils.ApiResponse;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/storeowner")
public class StoreOwnerController {
    @Autowired
    private StoreOwnerService storeOwnerService;

    @Autowired
    private StoreOwnerRepository storeOwnerRepository;
  @Autowired
  private EmployeeService employeeService;
  @Autowired
  private ConsultationService consultationService;
  @Autowired
  private PaymentService paymentService;

  // Lấy store owner hiện tại
    private StoreOwner getCurrentStoreOwner() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        return SecurityUtils.resolveCurrentUser(authentication, storeOwnerRepository::findById, storeOwnerRepository::findByUsername);
    }

    @PostMapping("/employee/create")
    @PreAuthorize("hasRole('STOREOWNER')")
    public ResponseEntity<ApiResponse<EmployeeDTO>> createEmployee(@RequestBody EmployeeDTO employeeDTO) {
        // Lấy thông tin StoreOwner hiện tại
        StoreOwner storeOwner = getCurrentStoreOwner();
        if (storeOwner == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new ApiResponse<>("Không tìm thấy thông tin StoreOwner", null));
        }

        ApiResponse<EmployeeDTO> responseDTO = storeOwnerService.createEmployee(storeOwner, employeeDTO);

        if (responseDTO.getData() == null) {
            return ResponseEntity.badRequest().body(new ApiResponse<>(responseDTO.getMessage(), null));
        }

      return ResponseEntity.ok(responseDTO);
    }

    @DeleteMapping("/employee/delete")
    @PreAuthorize("hasRole('STOREOWNER')")
    public ResponseEntity<ApiResponse<String>> deleteEmployee(
            @RequestParam(required = false) String email,
            @RequestParam(required = false) String phone,
            @RequestParam(required = false) String username) {

      StoreOwner storeOwner = getCurrentStoreOwner();
      if (storeOwner == null) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(new ApiResponse<>("Không tìm thấy thông tin StoreOwner", null));
      }

      // Tạo EmployeeDTO từ các param
      EmployeeDTO employeeDTO = new EmployeeDTO();
      employeeDTO.setEmail(email);
      employeeDTO.setPhone(phone);
      employeeDTO.setUsername(username);

      ApiResponse<String> response = storeOwnerService.deleteEmployee(storeOwner, employeeDTO);
      if (response.getData() == null) {
        return ResponseEntity.badRequest().body(response);
      }

      return ResponseEntity.ok(response);
    }

    @PutMapping("/employee/update")
    @PreAuthorize("hasRole('STOREOWNER')")
    public ResponseEntity<ApiResponse<EmployeeDTO>> updateEmployee(@RequestBody EmployeeDTO employeeDTO) {
        StoreOwner storeOwner = getCurrentStoreOwner();
        if (storeOwner == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new ApiResponse<>("Không tìm thấy thông tin StoreOwner", null));
        }

        ApiResponse<EmployeeDTO> responseDTO = storeOwnerService.updateEmployee(storeOwner, employeeDTO);

        if (responseDTO.getData() == null) {
            return ResponseEntity.badRequest().body(new ApiResponse<>(responseDTO.getMessage(), null));
        }

        return ResponseEntity.ok(responseDTO);
    }

    @GetMapping("/employees")
    @PreAuthorize("hasRole('STOREOWNER')")
    public ResponseEntity<PagedResponse<EmployeeDTO>> getMyEmployees(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        StoreOwner storeOwner = getCurrentStoreOwner();
        if (storeOwner == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new PagedResponse<>("Không tìm thấy thông tin StoreOwner", null));
        }
        PagedResponse<EmployeeDTO> response = employeeService.getAllEmployeesByStoreOwner(storeOwner, page, size);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/shop/create")
    @PreAuthorize("hasRole('STOREOWNER')")
    public ResponseEntity<ApiResponse<LaundryShopDTO>> createShop(@RequestBody LaundryShopDTO laundryShopDTO) {
        //Lấy thông tin storeowner hiện tại
        StoreOwner storeOwner = getCurrentStoreOwner();
        if (storeOwner == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new ApiResponse<>("Không tìm thấy thông tin storeowner", null));
        }

        ApiResponse<LaundryShopDTO> response = storeOwnerService.createShop(storeOwner, laundryShopDTO);

        if (response.getData() == null) {
            return ResponseEntity.badRequest().body(response);
        }

        return ResponseEntity.ok(response);
    }

    @PutMapping("/shop/update")
    @PreAuthorize("hasRole('STOREOWNER')")
    public ResponseEntity<ApiResponse<LaundryShopDTO>> updateShop(@RequestBody LaundryShopDTO laundryShopDTO) {
        //Kiểm tra thông tin storeowner
        StoreOwner storeOwner = getCurrentStoreOwner();
        if (storeOwner == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new ApiResponse<>("Không tìm thấy thông tin storeowner"));
        }

        ApiResponse<LaundryShopDTO> response = storeOwnerService.updateLaundryShop(storeOwner, laundryShopDTO);

        if (response.getData() == null) {
            return ResponseEntity.badRequest().body(response);
        }

        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/shop/delete")
    @PreAuthorize("hasRole('STOREOWNER')")
    public ResponseEntity<ApiResponse<String>> deleteShop(
            @RequestBody(required = false) LaundryShopDTO laundryShopDTO,
            @RequestParam(required = false) Long id) {
        //Kiểm tra thông tin storeowner
        StoreOwner storeOwner = getCurrentStoreOwner();
        if (storeOwner == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new ApiResponse<>("Không tìm thấy thông tin storeowner"));
        }

        LaundryShopDTO payload = laundryShopDTO != null ? laundryShopDTO : new LaundryShopDTO();
        if (id != null) {
            payload.setId(id);
        }

        ApiResponse<String> response = storeOwnerService.deleteLaundryShop(storeOwner, payload);
        if (response.getData() == null) {
            return ResponseEntity.badRequest().body(response);
        }

        return ResponseEntity.ok(response);
    }

    @PostMapping("/category/add")
    @PreAuthorize("hasRole('STOREOWNER')")
    public ResponseEntity<ApiResponse<ServiceCategoryDTO>> addServiceCategory(@RequestBody ServiceCategoryDTO serviceCategoryDTO) {
        //Kiểm tra thông tin storeowner
        StoreOwner storeOwner = getCurrentStoreOwner();
        if (storeOwner == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new ApiResponse<>("Không tìm thấy thông tin storeowner"));
        }

        ApiResponse<ServiceCategoryDTO> response = storeOwnerService.createServiceCategory(storeOwner, serviceCategoryDTO);

        if (response.getData() == null) {
            return ResponseEntity.badRequest().body(response);
        }

        return ResponseEntity.ok(response);
    }

    @PutMapping("/category/update")
    @PreAuthorize("hasRole('STOREOWNER')")
    public ResponseEntity<ApiResponse<ServiceCategoryDTO>> updateServiceCategory(@RequestBody ServiceCategoryDTO serviceCategoryDTO) {
        //Kiểm tra thông tin storeowner
        StoreOwner storeOwner = getCurrentStoreOwner();
        if (storeOwner == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new ApiResponse<>("Không tìm thấy thông tin storeowner"));
        }

        ApiResponse<ServiceCategoryDTO> response = storeOwnerService.updateServiceCategory(storeOwner, serviceCategoryDTO);

        if (response.getData() == null) {
            return ResponseEntity.badRequest().body(response);
        }

        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/category/delete")
    @PreAuthorize("hasRole('STOREOWNER')")
    public ResponseEntity<ApiResponse<Integer>> deleteServiceCategory(
            @RequestParam(required = false) Long id) {
        //Kiểm tra thông tin storeowner
        StoreOwner storeOwner = getCurrentStoreOwner();
        if (storeOwner == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new ApiResponse<>("Không tìm thấy thông tin storeowner"));
        }

        ServiceCategoryDTO serviceCategoryDTO = new ServiceCategoryDTO();
        serviceCategoryDTO.setId(id);

        ApiResponse<Integer> response = storeOwnerService.deleteServiceCategory(storeOwner, serviceCategoryDTO);
        if (response.getData() == null) {
            return ResponseEntity.badRequest().body(response);
        }

        return ResponseEntity.ok(response);
    }

    @PostMapping("/service/add")
    @PreAuthorize("hasRole('STOREOWNER')")
    public ResponseEntity<ApiResponse<ServiceDTO>> addService(@RequestBody ServiceDTO serviceDTO) {
        //Kiểm tra thông tin storeowner
        StoreOwner storeOwner = getCurrentStoreOwner();
        if (storeOwner == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new ApiResponse<>("Không tìm thấy thông tin storeowner"));
        }

        ApiResponse<ServiceDTO> response = storeOwnerService.createService(storeOwner, serviceDTO);

        if (response.getData() == null) {
            return ResponseEntity.badRequest().body(response);
        }

        return ResponseEntity.ok(response);
    }

    @PutMapping("/service/update")
    @PreAuthorize("hasRole('STOREOWNER')")
    public ResponseEntity<ApiResponse<ServiceDTO>> updateService(@RequestBody ServiceDTO serviceDTO) {
        //Kiểm tra thông tin storeowner
        StoreOwner storeOwner = getCurrentStoreOwner();
        if (storeOwner == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new ApiResponse<>("Không tìm thấy thông tin storeowner"));
        }

        ApiResponse<ServiceDTO> response = storeOwnerService.updateService(storeOwner, serviceDTO);

        if (response.getData() == null) {
            return ResponseEntity.badRequest().body(response);
        }

        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/service/delete")
    @PreAuthorize("hasRole('STOREOWNER')")
    public ResponseEntity<ApiResponse<Integer>> deleteService(
            @RequestParam(required = false) Long id) {
        //Kiểm tra thông tin storeowner
        StoreOwner storeOwner = getCurrentStoreOwner();
        if (storeOwner == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new ApiResponse<>("Không tìm thấy thông tin storeowner"));
        }

        ServiceDTO serviceDTO = new ServiceDTO();
        serviceDTO.setId(id);

        ApiResponse<Integer> response = storeOwnerService.deleteService(storeOwner, serviceDTO);
        if (response.getData() == null) {
            return ResponseEntity.badRequest().body(response);
        }

        return ResponseEntity.ok(response);
    }

    @GetMapping("/manager/service")
    @PreAuthorize("hasRole('STOREOWNER')")
    public ResponseEntity<PagedResponse<CategoryWithServiceDTO>> getAllCategoriesWithServicesByStore(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
      StoreOwner storeOwner = getCurrentStoreOwner();
      if (storeOwner == null) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(new PagedResponse<>("Không tìm thấy thông tin storeowner", null));
      }
      PagedResponse<CategoryWithServiceDTO> response = storeOwnerService.getAllCategoriesWithServicesByStore(storeOwner, page, size);
      return ResponseEntity.ok(response);
    }

    @GetMapping("/manager/order")
    @PreAuthorize("hasRole('STOREOWNER')")
    public ResponseEntity<PagedResponse<OrderResponse>> getAllOrdersByStoreOwner(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
      StoreOwner storeOwner = getCurrentStoreOwner();
      if (storeOwner == null) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(new PagedResponse<>("Không tìm thấy thông tin storeowner", null));
      }
      PagedResponse<OrderResponse> response = storeOwnerService.getAllOrdersByStoreOwner(storeOwner, page, size);
      return ResponseEntity.ok(response);
    }

    @GetMapping("/shop")
    @PreAuthorize("hasRole('STOREOWNER')")
    public ResponseEntity<ApiResponse<LaundryShopDTO>> getMyLaundryShop() {
        StoreOwner storeOwner = getCurrentStoreOwner();
        if (storeOwner == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new ApiResponse<>("Không tìm thấy thông tin storeowner", null));
        }
        ApiResponse<LaundryShopDTO> responseDTO = storeOwnerService.getLaundryShopByStoreOwner(storeOwner);
        return ResponseEntity.ok(responseDTO);
    }

    @GetMapping("/consultations")
    @PreAuthorize("hasRole('STOREOWNER')")
    public ResponseEntity<PagedResponse<ConsultationResponse>> getConsultations(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        StoreOwner storeOwner = getCurrentStoreOwner();
        if (storeOwner == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new PagedResponse<>("Không tìm thấy thông tin storeowner", null));
        }
        return ResponseEntity.ok(consultationService.getStoreOwnerConsultations(storeOwner, page, size));
    }

    @PutMapping("/consultations/{id}/status")
    @PreAuthorize("hasRole('STOREOWNER')")
    public ResponseEntity<ApiResponse<ConsultationResponse>> updateConsultationStatus(
            @PathVariable Long id,
            @RequestParam String status) {
        StoreOwner storeOwner = getCurrentStoreOwner();
        if (storeOwner == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new ApiResponse<>("Không tìm thấy thông tin storeowner", null));
        }
        ConsultationStatus targetStatus;
        try {
            targetStatus = ConsultationStatus.valueOf(status.trim().toUpperCase());
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse<>("Trạng thái yêu cầu tư vấn không hợp lệ", null));
        }
        ApiResponse<ConsultationResponse> response = consultationService.updateStatusByStoreOwner(storeOwner, id, targetStatus);
        if (response.getData() == null) {
            return ResponseEntity.badRequest().body(response);
        }
        return ResponseEntity.ok(response);
    }

    @GetMapping("/payments")
    @PreAuthorize("hasRole('STOREOWNER')")
    public ResponseEntity<PagedResponse<PaymentRecordDTO>> getShopPayments(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        StoreOwner storeOwner = getCurrentStoreOwner();
        if (storeOwner == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new PagedResponse<>("Không tìm thấy thông tin storeowner", null));
        }
        return ResponseEntity.ok(paymentService.getStoreOwnerPayments(storeOwner, page, size));
    }

    @PostMapping("/orders/{orderId}/confirm-payment")
    @PreAuthorize("hasRole('STOREOWNER')")
    public ResponseEntity<ApiResponse<PaymentRecordDTO>> confirmOrderPayment(
            @PathVariable Long orderId,
            @RequestBody(required = false) PaymentConfirmRequest request) {
        StoreOwner storeOwner = getCurrentStoreOwner();
        if (storeOwner == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new ApiResponse<>("Không tìm thấy thông tin storeowner", null));
        }
        ApiResponse<PaymentRecordDTO> response = paymentService.confirmOrderPayment(orderId, request);
        if (response.getData() == null) {
            return ResponseEntity.badRequest().body(response);
        }
        return ResponseEntity.ok(response);
    }

    @PostMapping("/orders/{orderId}/cancel-payment")
    @PreAuthorize("hasRole('STOREOWNER')")
    public ResponseEntity<ApiResponse<PaymentRecordDTO>> cancelOrderPayment(
            @PathVariable Long orderId,
            @RequestParam(required = false) String note) {
        StoreOwner storeOwner = getCurrentStoreOwner();
        if (storeOwner == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new ApiResponse<>("Không tìm thấy thông tin storeowner", null));
        }
        ApiResponse<PaymentRecordDTO> response = paymentService.cancelOrderPayment(orderId, note);
        if (response.getData() == null) {
            return ResponseEntity.badRequest().body(response);
        }
        return ResponseEntity.ok(response);
    }

    @PostMapping("/paykit/lookup")
    @PreAuthorize("hasRole('STOREOWNER')")
    public ResponseEntity<ApiResponse<CassoOpenPlatformClient.PaykitLookupData>> lookupBankAccount(
            @RequestBody PaykitLookupRequest request) {
        CassoOpenPlatformClient.PaykitLookupData data = paymentService.lookupBankAccount(
                request != null ? request.getBin() : null,
                request != null ? request.getAccountNumber() : null
        );
        return ResponseEntity.ok(new ApiResponse<>("Tra cứu tài khoản ngân hàng thành công", data));
    }
}