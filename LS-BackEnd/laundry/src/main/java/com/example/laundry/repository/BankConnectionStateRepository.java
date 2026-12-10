package com.example.laundry.repository;

import com.example.laundry.models.payment.BankConnectionState;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface BankConnectionStateRepository extends JpaRepository<BankConnectionState, String> {
}
