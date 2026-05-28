package com.expense.backend.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.time.LocalDateTime;

public class ExpenseDto {

    @Data
    public static class CreateRequest {
        @NotNull(message = "Amount is required")
        @Min(value = 0, message = "Amount must be positive")
        private Double amount;

        @NotBlank(message = "Category is required")
        private String category;

        @NotBlank(message = "Type is required")
        @Pattern(regexp = "income|expense", message = "Type must be 'income' or 'expense'")
        private String type;

        @NotNull(message = "Date is required")
        private LocalDateTime date;

        @Size(max = 500, message = "Note cannot exceed 500 characters")
        private String note;
    }

    @Data
    public static class UpdateRequest {
        @Min(value = 0, message = "Amount must be positive")
        private Double amount;

        private String category;

        @Pattern(regexp = "income|expense", message = "Type must be 'income' or 'expense'")
        private String type;

        private LocalDateTime date;

        @Size(max = 500, message = "Note cannot exceed 500 characters")
        private String note;
    }

    @Data
    public static class ExpenseResponse {
        private boolean success;
        private String message;
        private Object expense;
        private Object expenses;

        public static ExpenseResponse of(boolean success, String message, Object expense) {
            ExpenseResponse r = new ExpenseResponse();
            r.success = success;
            r.message = message;
            r.expense = expense;
            return r;
        }

        public static ExpenseResponse list(boolean success, Object expenses) {
            ExpenseResponse r = new ExpenseResponse();
            r.success = success;
            r.expenses = expenses;
            return r;
        }
    }
}
