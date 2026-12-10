package com.example.laundry.repository;

import com.example.laundry.models.payment.BankSyncRun;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Repository
public interface BankSyncRunRepository extends JpaRepository<BankSyncRun, Long> {
    Optional<BankSyncRun> findTopByAccountIdOrderByCreatedAtEpochMsDescIdDesc(String accountId);

    List<BankSyncRun> findByAccountIdInOrderByCreatedAtEpochMsDescIdDesc(Collection<String> accountIds);
}
