package com.example.demo.controller;

import com.example.demo.dto.ExpenseClaimRequest;
import com.example.demo.dto.ReviewRequest;
import com.example.demo.entity.ExpenseClaim;
import com.example.demo.enums.ClaimStatus;
import com.example.demo.enums.Department;
import com.example.demo.enums.ExpenseCategory;
import com.example.demo.service.ExpenseClaimService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/claims")
@Validated
public class ExpenseClaimController {
	private final ExpenseClaimService claimService;

	public ExpenseClaimController(ExpenseClaimService claimService) {
		this.claimService = claimService;
	}

	@PostMapping
	public ExpenseClaim submitClaim(@Valid @RequestBody ExpenseClaimRequest request) {
		return claimService.submitClaim(request);
	}

	@GetMapping
	public List<ExpenseClaim> getClaims(@RequestParam(required = false) Department department,
			@RequestParam(required = false) @Min(value = 1, message = "Month must be between 1 and 12") @Max(value = 12, message = "Month must be between 1 and 12") Integer month,
			@RequestParam(required = false) @Min(value = 2000, message = "Year must be valid") @Max(value = 2100, message = "Year must be valid") Integer year,
			@RequestParam(required = false) ClaimStatus status,
			@RequestParam(required = false) ExpenseCategory category, @RequestParam(required = false) String search) {
		return claimService.getClaims(department, month, year, status, category, search);
	}

	@GetMapping("/{id}")
	public ExpenseClaim getClaim(@PathVariable Long id) {
		return claimService.getClaim(id);
	}

	@PutMapping("/{id}/approve")
	public ExpenseClaim approveClaim(@PathVariable Long id, @Valid @RequestBody(required = false) ReviewRequest request) {
		return claimService.approveClaim(id, request);
	}

	@PutMapping("/{id}/reject")
	public ExpenseClaim rejectClaim(@PathVariable Long id, @Valid @RequestBody ReviewRequest request) {
		return claimService.rejectClaim(id, request);
	}
}