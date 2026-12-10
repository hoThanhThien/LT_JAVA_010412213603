package com.example.laundry.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DeeplinkCreateDTO {
    private Long orderId;
    private String app;
    private String guestToken;
    private String redirectUrl;
}
