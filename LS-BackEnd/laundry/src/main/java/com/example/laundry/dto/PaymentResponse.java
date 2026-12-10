package com.example.laundry.dto;

import lombok.Builder;
import lombok.Data;

import java.util.Date;

@Data
@Builder
public class PaymentResponse {
  private Long orderId;
  private Double totalAmount;
  private String accountHolder;
  private String bankName;
  private String bankBin;
  private String bankDeeplinkCode;
  private String accountNumber;
  private String transferContent;
  private String paymentStatus;
  private String paymentMethod;
  private String confirmedBy;
  private String note;
  private Date paymentDate;
  private String qrCode;
}
