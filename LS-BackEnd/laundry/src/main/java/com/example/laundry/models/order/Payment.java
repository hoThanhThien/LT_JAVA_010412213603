package com.example.laundry.models.order;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.util.Date;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "payments")
public class Payment {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name="order_id", nullable = false)
    private Order order;

    @Column(name="payment_method", nullable = false)
    private String paymentMethod;

    @Column(nullable = false)
    private double amount;

    @Column(nullable = false)
    private String status;

    @Column(name = "external_transaction_id", unique = true, length = 128)
    private String externalTransactionId;

    @Column(name = "confirmed_by", length = 120)
    private String confirmedBy;

    @Column(name = "note", length = 255)
    private String note;

    @CreationTimestamp
    @Column(name="payment_date", nullable = false)
    private Date paymentDate;

    public Payment(Order order, String paymentMethod, double amount, Date paymentDate) {
        this.order = order;
        this.paymentMethod = paymentMethod;
        this.amount = amount;
        this.paymentDate = new Date();
    }
}
