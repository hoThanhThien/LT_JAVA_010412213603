package com.example.laundry.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class BankSyncRequest {
    private Long simulateOrderId;
    private String transactionId;
    private Double amount;
    private String description;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class BankSyncResultDTO {
        private String source;
        private int fetchedCount;
        private int settledCount;
        private List<Long> settledOrderIds;
        private String message;
    }
}
