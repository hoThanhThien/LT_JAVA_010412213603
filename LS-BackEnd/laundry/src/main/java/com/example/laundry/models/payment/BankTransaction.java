package com.example.laundry.models.payment;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(
        name = "bank_transactions",
        indexes = {
                @Index(name = "idx_bank_tx_acct_date", columnList = "account_id,transaction_date"),
                @Index(name = "idx_bank_tx_num_date", columnList = "account_number,transaction_date")
        }
)
public class BankTransaction {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "dedup_key", nullable = false, unique = true, length = 191)
    private String dedupKey;

    @Column(name = "account_id", nullable = false, length = 64)
    private String accountId;

    @Column(name = "account_number", nullable = false, length = 64)
    private String accountNumber;

    @Column(name = "account_name", length = 255)
    private String accountName;

    @Column(name = "transaction_date", nullable = false, length = 16)
    private String transactionDate;

    @Column(name = "transaction_datetime", length = 64)
    private String transactionDatetime;

    @Column(name = "booking_date", length = 32)
    private String bookingDate;

    @Column(name = "virtual_account_number", length = 64)
    private String virtualAccountNumber;

    @Column(nullable = false)
    private Double amount;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(length = 191)
    private String reference;

    @Column(name = "running_balance")
    private Double runningBalance;

    @Column(name = "counter_account_number", length = 64)
    private String counterAccountNumber;

    @Column(name = "counter_account_name", length = 255)
    private String counterAccountName;

    @Column(name = "counter_account_bank_name", length = 255)
    private String counterAccountBankName;

    @Lob
    @Column(name = "raw_json", nullable = false, columnDefinition = "LONGTEXT")
    private String rawJson;

    @Column(name = "first_seen_at", nullable = false, length = 40)
    private String firstSeenAt;
}
