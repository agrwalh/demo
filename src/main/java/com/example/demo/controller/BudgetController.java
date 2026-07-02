package com.example.demo.controller;

import com.example.demo.dto.BudgetRequest;
import com.example.demo.entity.DepartmentBudget;
import com.example.demo.service.BudgetService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/budgets")
public class BudgetController {
    private final BudgetService budgetService;

    public BudgetController(BudgetService budgetService) {
        this.budgetService = budgetService;
    }

    @PostMapping
    public DepartmentBudget createBudget(@Valid @RequestBody BudgetRequest request) {
        return budgetService.createBudget(request);
    }

    @GetMapping
    public List<DepartmentBudget> getBudgets() {
        return budgetService.getBudgets();
    }

    @PutMapping("/{id}")
    public DepartmentBudget updateBudget(@PathVariable Long id, @Valid @RequestBody BudgetRequest request) {
        return budgetService.updateBudget(id, request);
    }

    @DeleteMapping("/{id}")
    public void deleteBudget(@PathVariable Long id) {
        budgetService.deleteBudget(id);
    }
}