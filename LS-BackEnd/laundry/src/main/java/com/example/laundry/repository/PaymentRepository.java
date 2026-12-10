package com.example.laundry.repository;

import com.example.laundry.models.order.Payment;
import com.example.laundry.models.shop.LaundryShop;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Integer> {
  Optional<Payment> findByOrderId(Long orderId);
  boolean existsByExternalTransactionId(String externalTransactionId);

  @Override
  @EntityGraph(attributePaths = {"order", "order.customer", "order.laundryShop"})
  Page<Payment> findAll(Pageable pageable);

  @EntityGraph(attributePaths = {"order", "order.customer", "order.laundryShop"})
  Page<Payment> findByOrder_LaundryShop(LaundryShop shop, Pageable pageable);
}
