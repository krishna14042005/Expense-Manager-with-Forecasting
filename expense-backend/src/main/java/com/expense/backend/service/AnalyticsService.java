package com.expense.backend.service;

import com.expense.backend.model.Expense;
import com.expense.backend.repository.ExpenseRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private final ExpenseRepository expenseRepository;

    public Map<String, Object> getAnalytics(String userId) {
        YearMonth now = YearMonth.now();
        LocalDateTime start = now.atDay(1).atStartOfDay();
        LocalDateTime end = now.atEndOfMonth().atTime(23, 59, 59);

        List<Expense> expenses = expenseRepository.findByUserIdAndDateBetweenOrderByDateDesc(userId, start, end);

        double totalIncome = expenses.stream()
                .filter(e -> "income".equals(e.getType()))
                .mapToDouble(Expense::getAmount).sum();

        double totalExpense = expenses.stream()
                .filter(e -> "expense".equals(e.getType()))
                .mapToDouble(Expense::getAmount).sum();

        double balance = totalIncome - totalExpense;
        Object savingsRate = totalIncome > 0
                ? String.format("%.2f", (balance / totalIncome) * 100)
                : 0;

        // Category breakdown (expenses only)
        Map<String, Double> categoryBreakdown = new LinkedHashMap<>();
        expenses.stream()
                .filter(e -> "expense".equals(e.getType()))
                .forEach(e -> categoryBreakdown.merge(e.getCategory(), e.getAmount(), Double::sum));

        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("totalIncome", totalIncome);
        summary.put("totalExpense", totalExpense);
        summary.put("balance", balance);
        summary.put("savingsRate", savingsRate);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("success", true);
        result.put("summary", summary);
        result.put("categoryBreakdown", categoryBreakdown);
        return result;
    }
}
