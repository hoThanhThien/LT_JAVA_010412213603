package com.example.laundry.services;

import com.example.laundry.dto.*;
import com.example.laundry.models.user.Customer;
import com.example.laundry.utils.ApiResponse;

public interface CustomerService extends UserService{
    Customer addCustomer(Customer customer);
    CustomerResponseDTO register(RegisterRequest registerRequest);
    ApiResponse<OrderResponse> bookService(Customer customer, OrderDTO orderDTO);
    ApiResponse<OrderResponse> bookGuestService(OrderDTO orderDTO);
    ApiResponse<CustomerDTO> updateCustomer(Customer customer, CustomerDTO customerDTO);
    PagedResponse<OrderResponse> historyOrder(Customer customer, int page, int size);
}
