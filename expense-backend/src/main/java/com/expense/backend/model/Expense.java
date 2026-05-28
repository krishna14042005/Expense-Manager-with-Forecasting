package com.expense.backend.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "expenses", indexes = {
    @Index(name = "user_date_idx", columnList = "userId, date"),
    @Index(name = "user_category_idx", columnList = "userId, category")
})
public class Expense {

    @Id
    @Column(length = 36)
    private String id;

    @Column(nullable = false, length = 36)
    private String userId;

    @Column(nullable = false)
    private Double amount;

    @Column(nullable = false)
    private String category; // Food, Rent, Travel, Shopping, Entertainment, Healthcare, Education, Utilities, Salary, Investment, Other

    @Column(nullable = false)
    private String type; // income | expense

    @Column(nullable = false)
    private LocalDateTime date;

    @Column(length = 500)
    private String note;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    public void prePersist() {
        if (id == null) {
            id = UUID.randomUUID().toString();
        }
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }
}
