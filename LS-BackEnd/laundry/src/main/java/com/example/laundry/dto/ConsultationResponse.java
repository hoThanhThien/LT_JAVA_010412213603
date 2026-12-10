package com.example.laundry.dto;

import com.example.laundry.models.order.ConsultationRequest;
import com.example.laundry.models.order.ConsultationStatus;
import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Date;

@Data
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ConsultationResponse {
    private Long id;
    private String customerName;
    private String phone;
    private String note;
    private Long laundryShopId;
    private String laundryShopName;
    private ConsultationStatus status;
    private Boolean guest;
    private Date createdAt;
    private Date updatedAt;

    public static ConsultationResponse from(ConsultationRequest request) {
        ConsultationResponse response = new ConsultationResponse();
        response.setId(request.getId());
        response.setCustomerName(request.getCustomerName());
        response.setPhone(request.getPhone());
        response.setNote(request.getNote());
        if (request.getLaundryShop() != null) {
            response.setLaundryShopId(request.getLaundryShop().getId());
            response.setLaundryShopName(request.getLaundryShop().getName());
        }
        response.setStatus(request.getStatus());
        response.setGuest(request.getCustomer() == null);
        response.setCreatedAt(request.getCreatedAt());
        response.setUpdatedAt(request.getUpdatedAt());
        return response;
    }
}
