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
        name = "bank_sync_runs",
        indexes = {
                @Index(name = "idx_bank_sync_acct_created", columnList = "account_id,created_at_epoch_ms")
        }
)
public class BankSyncRun {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "account_id", nullable = false, length = 64)
    private String accountId;

    @Column(name = "from_date", nullable = false, length = 16)
    private String fromDate;

    @Column(name = "to_date", nullable = false, length = 16)
    private String toDate;

    @Column(nullable = false)
    private Integer fetched;

    @Column(nullable = false)
    private Integer inserted;

    @Column(nullable = false)
    private Integer skipped;

    @Column(name = "created_at", nullable = false, length = 40)
    private String createdAt;

    @Column(name = "created_at_epoch_ms", nullable = false)
    private Long createdAtEpochMs;
}
