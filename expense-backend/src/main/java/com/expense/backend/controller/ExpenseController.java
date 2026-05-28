package com.expense.backend.controller;

import com.expense.backend.dto.ExpenseDto;
import com.expense.backend.model.Expense;
import com.expense.backend.security.UserPrincipal;
import com.expense.backend.service.ExpenseService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/expenses")
@RequiredArgsConstructor
public class ExpenseController {

    private final ExpenseService expenseService;

    @GetMapping
    public ResponseEntity<?> getExpenses(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String type) {

        List<Expense> expenses = expenseService.getExpenses(
                principal.getUserId(), startDate, endDate, category, type);
        return ResponseEntity.ok(Map.of("success", true, "expenses", expenses));
    }

    @PostMapping
    public ResponseEntity<?> createExpense(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody ExpenseDto.CreateRequest request) {

        Expense expense = expenseService.createExpense(principal.getUserId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(
                Map.of("success", true, "message", "Expense created successfully", "expense", expense));
    }

    @PutMapping
    public ResponseEntity<?> updateExpense(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam String id,
            @Valid @RequestBody ExpenseDto.UpdateRequest request) {

        Expense expense = expenseService.updateExpense(id, principal.getUserId(), request);
        return ResponseEntity.ok(
                Map.of("success", true, "message", "Expense updated successfully", "expense", expense));
    }

    @DeleteMapping
    public ResponseEntity<?> deleteExpense(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam String id) {

        expenseService.deleteExpense(id, principal.getUserId());
        return ResponseEntity.ok(
                Map.of("success", true, "message", "Expense deleted successfully"));
    }
}
