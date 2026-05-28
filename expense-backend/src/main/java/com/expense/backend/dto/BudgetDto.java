package com.expense.backend.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

public class BudgetDto {

    @Data
    public static class SetBudgetRequest {
        @NotNull(message = "Monthly limit is required")
        @Min(value = 0, message = "Monthly limit must be positive")
        private Double monthlyLimit;
    }

    @Data
    public static class SpendingSummary {
        private Double total;
        private Double remaining;
        private String percentUsed;

        public SpendingSummary(Double total, Double remaining, String percentUsed) {
            this.total = total;
            this.remaining = remaining;
            this.percentUsed = percentUsed;
        }
    }

    @Data
    public static class BudgetResponse {
        private boolean success;
        private Object budget;
        private SpendingSummary spending;

        public BudgetResponse(boolean success, Object budget, SpendingSummary spending) {
            this.success = success;
            this.budget = budget;
            this.spending = spending;
        }
    }
}
