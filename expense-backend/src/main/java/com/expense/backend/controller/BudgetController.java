package com.expense.backend.controller;

import com.expense.backend.dto.BudgetDto;
import com.expense.backend.security.UserPrincipal;
import com.expense.backend.service.BudgetService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/budget")
@RequiredArgsConstructor
public class BudgetController {

    private final BudgetService budgetService;

    @GetMapping
    public ResponseEntity<BudgetDto.BudgetResponse> getBudget(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(budgetService.getBudget(principal.getUserId()));
    }

    @PostMapping
    public ResponseEntity<BudgetDto.BudgetResponse> setBudget(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody BudgetDto.SetBudgetRequest request) {
        return ResponseEntity.ok(budgetService.setBudget(principal.getUserId(), request.getMonthlyLimit()));
    }
}
