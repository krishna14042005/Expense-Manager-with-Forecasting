package com.expense.backend.repository;

import com.expense.backend.model.Expense;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface ExpenseRepository extends JpaRepository<Expense, String> {

    List<Expense> findByUserIdOrderByDateDesc(String userId);

    List<Expense> findByUserIdAndTypeOrderByDateDesc(String userId, String type);

    List<Expense> findByUserIdAndCategoryOrderByDateDesc(String userId, String category);

    List<Expense> findByUserIdAndDateBetweenOrderByDateDesc(String userId, LocalDateTime start, LocalDateTime end);

    List<Expense> findByUserIdAndTypeAndDateBetween(String userId, String type, LocalDateTime start, LocalDateTime end);

    List<Expense> findByType(String type);

    Optional<Expense> findByIdAndUserId(String id, String userId);
}
