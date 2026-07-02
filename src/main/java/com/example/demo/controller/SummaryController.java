package com.example.demo.controller;

import com.example.demo.dto.FinanceSummaryResponse;
import com.example.demo.enums.Department;
import com.example.demo.service.ExpenseClaimService;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/summary")
@Validated
public class SummaryController {
	private final ExpenseClaimService claimService;

	public SummaryController(ExpenseClaimService claimService) {
		this.claimService = claimService;
	}

	@GetMapping
	public FinanceSummaryResponse getSummary(@RequestParam Department department,
			@RequestParam @Min(value = 1, message = "Month must be between 1 and 12") @Max(value = 12, message = "Month must be between 1 and 12") Integer month,
			@RequestParam @Min(value = 2000, message = "Year must be valid") @Max(value = 2100, message = "Year must be valid") Integer year) {
		return claimService.getSummary(department, month, year);
	}
}