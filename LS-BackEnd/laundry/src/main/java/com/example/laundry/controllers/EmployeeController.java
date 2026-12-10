package com.example.laundry.controllers;

import com.example.laundry.dto.OrderResponse;
import com.example.laundry.dto.PagedResponse;
import com.example.laundry.dto.PaymentConfirmRequest;
import com.example.laundry.dto.PaymentRecordDTO;
import com.example.laundry.models.order.OrderStatus;
import com.example.laundry.models.user.Employee;
import com.example.laundry.repository.EmployeeRepository;
import com.example.laundry.security.SecurityUtils;
import com.example.laundry.services.EmployeeService;
import com.example.laundry.services.PaymentService;
import com.example.laundry.utils.ApiResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/employee")
public class EmployeeController {
  @Autowired
  private EmployeeService employeeService;
  @Autowired
  private EmployeeRepository employeeRepository;
  @Autowired
  private PaymentService paymentService;

  // Lấy employee hiện tại
  private Employee getCurrentEmployee() {
    Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
    return SecurityUtils.resolveCurrentUser(authentication, employeeRepository::findById, employeeRepository::findByUsername);
  }

  @PutMapping("/{orderId}/status")
  @PreAuthorize("hasRole('EMPLOYEE')")
  public ResponseEntity<ApiResponse<OrderResponse>> updateOrderStatus(@PathVariable Long orderId,
                                                       @RequestParam OrderStatus status) {
    Employee employee = getCurrentEmployee();
    if (employee == null) {
      return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
              .body(new ApiResponse<>("Không tìm thấy thông tin Employee", null));
    }

    ApiResponse<OrderResponse> response = employeeService.updateOrderStatus(orderId, status, employee);
    if (response.getData() == null) {
      return ResponseEntity.badRequest().body(response);
    }

    return ResponseEntity.ok(response);
  }

  @GetMapping("/orders")
  @PreAuthorize("hasRole('EMPLOYEE')")
  public ResponseEntity<PagedResponse<OrderResponse>> getOrders(
          @RequestParam(defaultValue = "0") int page,
          @RequestParam(defaultValue = "10") int size) {
    Employee employee = getCurrentEmployee();
    if (employee == null) {
      return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
              .body(new PagedResponse<>("Không tìm thấy thông tin Employee", null));
    }
    PagedResponse<OrderResponse> response = employeeService.getOrders(employee, page, size);
    return ResponseEntity.ok(response);
  }

  @PostMapping("/orders/{orderId}/confirm-payment")
  @PreAuthorize("hasRole('EMPLOYEE')")
  public ResponseEntity<ApiResponse<PaymentRecordDTO>> confirmOrderPayment(
          @PathVariable Long orderId,
          @RequestBody(required = false) PaymentConfirmRequest request) {
    Employee employee = getCurrentEmployee();
    if (employee == null) {
      return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
              .body(new ApiResponse<>("Không tìm thấy thông tin Employee", null));
    }
    ApiResponse<PaymentRecordDTO> response = paymentService.confirmOrderPayment(orderId, request);
    if (response.getData() == null) {
      return ResponseEntity.badRequest().body(response);
    }
    return ResponseEntity.ok(response);
  }
}
