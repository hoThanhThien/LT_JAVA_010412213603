package com.example.laundry.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

public final class BankStatementDTOs {
    private BankStatementDTOs() {}

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SyncRequest {
        private String accountId;
        private String fromDate;
        private String toDate;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LastSyncInfo {
        private String fromDate;
        private String toDate;
        private String createdAt;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class StoredStats {
        private long count;
        private String firstDate;
        private String lastDate;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class StatementAccountItem {
        private String accountId;
        private String accountNumber;
        private String accountName;
        private Double latestBalance;
        private String latestBalanceAt;
        private String status; // "ready" | "pending" | "error"
        private String errorCode;
        private String errorMessage;
        private List<String> siblingAccountNumbers;
        private LastSyncInfo lastSync;
        private StoredStats stored;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TransactionItem {
        private Long id;
        private String dedupKey;
        private String accountId;
        private String accountNumber;
        private String accountName;
        private String transactionDate;
        private String transactionDatetime;
        private String bookingDate;
        private String virtualAccountNumber;
        private Double amount;
        private String description;
        private String reference;
        private Double runningBalance;
        private String counterAccountNumber;
        private String counterAccountName;
        private String counterAccountBankName;
        private String rawJson;
        private String firstSeenAt;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class StatementSummary {
        private long creditCount;
        private double creditTotal;
        private long debitCount;
        private double debitTotal;
        private Double openingBalance;
        private Double closingBalance;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class QueryResponse {
        private List<TransactionItem> transactions;
        private List<StatementAccountItem> accounts;
        private List<StatementAccountItem> allConfiguredAccounts;
        private StatementSummary summary;
        private LastSyncInfo lastSync;
        private StoredStats stored;
        private long retryAfterSeconds;
        private int totalConnections;
        private String configWarning;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SyncItemResult {
        private String accountId;
        private boolean ok;
        private String fromDate;
        private String toDate;
        private int fetched;
        private int inserted;
        private int skipped;
        private int settledOrdersCount;
        private List<Long> settledOrderIds;
        private String errorCode;
        private String message;
        private Long retryAfterSeconds;
        private String warning;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SyncResponse {
        private List<SyncItemResult> results;
        private int totalFetched;
        private int totalInserted;
        private int totalSkipped;
        private int totalSettledOrders;
        private List<Long> settledOrderIds;
    }
}
