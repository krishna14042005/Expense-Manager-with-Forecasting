package com.expense.backend.service;

import com.expense.backend.dto.BudgetDto;
import com.expense.backend.model.Budget;
import com.expense.backend.model.Expense;
import com.expense.backend.repository.BudgetRepository;
import com.expense.backend.repository.ExpenseRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class BudgetService {

    private final BudgetRepository budgetRepository;
    private final ExpenseRepository expenseRepository;

    public BudgetDto.BudgetResponse getBudget(String userId) {
        YearMonth now = YearMonth.now();
        int month = now.getMonthValue();
        int year = now.getYear();

        Optional<Budget> budget = budgetRepository.findByUserIdAndMonthAndYear(userId, month, year);

        LocalDateTime start = now.atDay(1).atStartOfDay();
        LocalDateTime end = now.atEndOfMonth().atTime(23, 59, 59);

        List<Expense> expenses = expenseRepository.findByUserIdAndTypeAndDateBetween(
                userId, "expense", start, end);
        double totalSpent = expenses.stream().mapToDouble(Expense::getAmount).sum();

        BudgetDto.SpendingSummary spending;
        if (budget.isPresent()) {
            double limit = budget.get().getMonthlyLimit();
            String percent = String.format("%.2f", (totalSpent / limit) * 100);
            spending = new BudgetDto.SpendingSummary(totalSpent, limit - totalSpent, percent);
        } else {
            spending = new BudgetDto.SpendingSummary(totalSpent, null, null);
        }

        return new BudgetDto.BudgetResponse(true, budget.orElse(null), spending);
    }

    public BudgetDto.BudgetResponse setBudget(String userId, double monthlyLimit) {
        YearMonth now = YearMonth.now();
        int month = now.getMonthValue();
        int year = now.getYear();

        Budget budget = budgetRepository.findByUserIdAndMonthAndYear(userId, month, year)
                .orElse(new Budget());

        budget.setUserId(userId);
        budget.setMonthlyLimit(monthlyLimit);
        budget.setMonth(month);
        budget.setYear(year);
        budgetRepository.save(budget);

        // Recalculate spending after saving
        return getBudget(userId);
    }
}
