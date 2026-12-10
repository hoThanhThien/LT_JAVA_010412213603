package com.example.laundry.dto;

import com.example.laundry.models.order.Order;
import com.example.laundry.models.order.Payment;
import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Date;

@Data
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class PaymentRecordDTO {
    private Long id;
    private Long orderId;
    private String customerName;
    private String phone;
    private Boolean guestOrder;
    private String laundryShopName;
    private String paymentMethod;
    private Double amount;
    private String status;
    private String externalTransactionId;
    private String confirmedBy;
    private String note;
    private Date paymentDate;

    public static PaymentRecordDTO from(Payment payment) {
        PaymentRecordDTO dto = new PaymentRecordDTO();
        dto.setId(payment.getId());
        dto.setPaymentMethod(payment.getPaymentMethod());
        dto.setAmount(payment.getAmount());
        dto.setStatus(payment.getStatus());
        dto.setExternalTransactionId(payment.getExternalTransactionId());
        dto.setConfirmedBy(payment.getConfirmedBy());
        dto.setNote(payment.getNote());
        dto.setPaymentDate(payment.getPaymentDate());

        Order order = payment.getOrder();
        if (order != null) {
            dto.setOrderId(order.getId());
            if (order.getCustomer() != null) {
                dto.setCustomerName(order.getUsername() != null && !order.getUsername().isBlank()
                        ? order.getUsername()
                        : order.getCustomer().getUsername());
                dto.setPhone(order.getPhone() != null && !order.getPhone().isBlank()
                        ? order.getPhone()
                        : order.getCustomer().getPhone());
                dto.setGuestOrder(false);
            } else {
                dto.setCustomerName(order.getUsername());
                dto.setPhone(order.getPhone());
                dto.setGuestOrder(true);
            }
            if (order.getLaundryShop() != null) {
                dto.setLaundryShopName(order.getLaundryShop().getName());
            }
        }
        return dto;
    }
}
