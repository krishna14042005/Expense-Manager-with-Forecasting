package com.expense.backend.service;

import com.expense.backend.model.Expense;
import com.expense.backend.repository.ExpenseRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ForecastService {

    private final ExpenseRepository expenseRepository;

    public Map<String, Object> getForecast() {
        List<Expense> transactions = expenseRepository.findByType("expense");

        // Group by "YYYY-M" key
        Map<String, Double> monthlyTotals = new TreeMap<>();
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("yyyy-M");

        for (Expense item : transactions) {
            String key = item.getDate().format(fmt);
            monthlyTotals.merge(key, item.getAmount(), Double::sum);
        }

        // Build historical data list sorted by month key
        List<Map<String, Object>> historicalData = monthlyTotals.entrySet().stream()
                .sorted(Map.Entry.comparingByKey())
                .map(entry -> {
                    Map<String, Object> point = new LinkedHashMap<>();
                    point.put("month", entry.getKey());
                    point.put("total", entry.getValue());
                    return point;
                })
                .collect(Collectors.toList());

        List<Double> totals = historicalData.stream()
                .map(d -> (Double) d.get("total"))
                .collect(Collectors.toList());

        double historicalAverage = totals.isEmpty() ? 0
                : totals.stream().mapToDouble(Double::doubleValue).sum() / totals.size();

        double predictedAmount = historicalAverage;
        if (totals.size() >= 2) {
            double last = totals.get(totals.size() - 1);
            double prev = totals.get(totals.size() - 2);
            double trend = last - prev;
            predictedAmount = last + trend;
        }

        String confidence;
        if (totals.size() >= 8)      confidence = "high";
        else if (totals.size() >= 4) confidence = "medium";
        else                         confidence = "low";

        Map<String, Object> forecast = new LinkedHashMap<>();
        forecast.put("predictedAmount", predictedAmount);
        forecast.put("historicalAverage", historicalAverage);
        forecast.put("confidence", confidence);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("success", true);
        result.put("historicalData", historicalData);
        result.put("forecast", forecast);
        return result;
    }
}
