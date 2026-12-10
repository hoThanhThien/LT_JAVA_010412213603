package com.example.laundry.repository;

import com.example.laundry.models.payment.BankTransaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Set;

@Repository
public interface BankTransactionRepository extends JpaRepository<BankTransaction, Long> {
    @Query("SELECT bt.dedupKey FROM BankTransaction bt WHERE bt.dedupKey IN :keys")
    Set<String> findExistingDedupKeys(@Param("keys") Collection<String> keys);

    List<BankTransaction> findByAccountIdInAndTransactionDateBetween(
            Collection<String> accountIds,
            String fromDate,
            String toDate
    );

    List<BankTransaction> findByAccountIdInAndAccountNumberAndTransactionDateBetween(
            Collection<String> accountIds,
            String accountNumber,
            String fromDate,
            String toDate
    );

    List<BankTransaction> findByAccountIdIn(Collection<String> accountIds);

    List<BankTransaction> findByAccountIdInAndAccountNumber(Collection<String> accountIds, String accountNumber);
}
