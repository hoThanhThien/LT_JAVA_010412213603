package com.example.laundry.repository;

import com.example.laundry.models.order.ConsultationRequest;
import com.example.laundry.models.shop.LaundryShop;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface ConsultationRequestRepository extends JpaRepository<ConsultationRequest, Long> {
    @Override
    @EntityGraph(attributePaths = {"customer", "laundryShop"})
    Page<ConsultationRequest> findAll(Pageable pageable);

    @EntityGraph(attributePaths = {"customer", "laundryShop"})
    @Query("SELECT c FROM ConsultationRequest c WHERE c.laundryShop IS NULL OR c.laundryShop = :shop")
    Page<ConsultationRequest> findForStoreOwner(@Param("shop") LaundryShop shop, Pageable pageable);
}
