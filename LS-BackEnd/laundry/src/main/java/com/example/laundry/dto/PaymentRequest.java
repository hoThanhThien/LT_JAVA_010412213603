package com.example.laundry.dto;

import lombok.Data;

@Data
public class PaymentRequest {
  private Long orderId;
  private String guestToken;
}
