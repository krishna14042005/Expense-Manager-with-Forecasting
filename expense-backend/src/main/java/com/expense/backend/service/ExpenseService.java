package com.expense.backend.service;

import com.expense.backend.dto.ExpenseDto;
import com.expense.backend.exception.BadRequestException;
import com.expense.backend.exception.ResourceNotFoundException;
import com.expense.backend.model.Expense;
import com.expense.backend.repository.ExpenseRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ExpenseService {

    private static final List<String> VALID_CATEGORIES = List.of(
            "Food", "Rent", "Travel", "Shopping", "Entertainment",
            "Healthcare", "Education", "Utilities", "Salary", "Investment", "Other"
    );

    private final ExpenseRepository expenseRepository;

    public List<Expense> getExpenses(String userId, String startDate, String endDate,
                                     String category, String type) {
        // Filter by date range + optional category/type
        if (startDate != null || endDate != null) {
            LocalDateTime start = startDate != null ? LocalDateTime.parse(startDate) : LocalDateTime.of(2000, 1, 1, 0, 0);
            LocalDateTime end = endDate != null ? LocalDateTime.parse(endDate) : LocalDateTime.now().plusYears(10);
            List<Expense> results = expenseRepository.findByUserIdAndDateBetweenOrderByDateDesc(userId, start, end);
            return results.stream()
                    .filter(e -> category == null || category.equals(e.getCategory()))
                    .filter(e -> type == null || type.equals(e.getType()))
                    .toList();
        }

        if (category != null && type != null) {
            return expenseRepository.findByUserIdOrderByDateDesc(userId).stream()
                    .filter(e -> category.equals(e.getCategory()) && type.equals(e.getType()))
                    .toList();
        }
        if (category != null) {
            return expenseRepository.findByUserIdAndCategoryOrderByDateDesc(userId, category);
        }
        if (type != null) {
            return expenseRepository.findByUserIdAndTypeOrderByDateDesc(userId, type);
        }

        return expenseRepository.findByUserIdOrderByDateDesc(userId);
    }

    public Expense createExpense(String userId, ExpenseDto.CreateRequest request) {
        validateCategory(request.getCategory());

        Expense expense = new Expense();
        expense.setUserId(userId);
        expense.setAmount(request.getAmount());
        expense.setCategory(request.getCategory());
        expense.setType(request.getType());
        expense.setDate(request.getDate());
        expense.setNote(request.getNote());

        return expenseRepository.save(expense);
    }

    public Expense updateExpense(String id, String userId, ExpenseDto.UpdateRequest request) {
        Expense expense = expenseRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Expense not found or unauthorized"));

        if (request.getAmount() != null) {
            if (request.getAmount() < 0) throw new BadRequestException("Amount must be positive");
            expense.setAmount(request.getAmount());
        }
        if (request.getCategory() != null) {
            validateCategory(request.getCategory());
            expense.setCategory(request.getCategory());
        }
        if (request.getType() != null)     expense.setType(request.getType());
        if (request.getDate() != null)     expense.setDate(request.getDate());
        if (request.getNote() != null)     expense.setNote(request.getNote());

        return expenseRepository.save(expense);
    }

    public void deleteExpense(String id, String userId) {
        Expense expense = expenseRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Expense not found or unauthorized"));
        expenseRepository.delete(expense);
    }

    private void validateCategory(String category) {
        if (!VALID_CATEGORIES.contains(category)) {
            throw new BadRequestException("Invalid category: " + category +
                    ". Must be one of: " + String.join(", ", VALID_CATEGORIES));
        }
    }
}
