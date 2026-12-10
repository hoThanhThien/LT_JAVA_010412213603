package com.example.laundry.services;

import com.example.laundry.dto.ConsultationRequestDTO;
import com.example.laundry.dto.ConsultationResponse;
import com.example.laundry.dto.PagedResponse;
import com.example.laundry.models.order.ConsultationStatus;
import com.example.laundry.models.user.Customer;
import com.example.laundry.models.user.StoreOwner;
import com.example.laundry.utils.ApiResponse;

public interface ConsultationService {
    ApiResponse<ConsultationResponse> createConsultation(Customer currentCustomer, ConsultationRequestDTO dto);

    PagedResponse<ConsultationResponse> getAdminConsultations(int page, int size);

    PagedResponse<ConsultationResponse> getStoreOwnerConsultations(StoreOwner storeOwner, int page, int size);

    ApiResponse<ConsultationResponse> updateStatusByAdmin(Long id, ConsultationStatus status);

    ApiResponse<ConsultationResponse> updateStatusByStoreOwner(StoreOwner storeOwner, Long id, ConsultationStatus status);
}
