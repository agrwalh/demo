package com.example.demo.dto;

import com.example.demo.enums.Department;
import java.math.BigDecimal;

public class FinanceSummaryResponse {
	private Department department;
	private Integer month;
	private Integer year;
	private BigDecimal monthlyBudget;
	private BigDecimal totalApprovedExpense;
	private BigDecimal totalPendingExpense;
	private BigDecimal remainingBudget;
	private long pendingClaims;
	private long approvedClaims;
	private long rejectedClaims;
	private double utilizationPercentage;

	public FinanceSummaryResponse(Department department, Integer month, Integer year, BigDecimal monthlyBudget,
			BigDecimal totalApprovedExpense, BigDecimal totalPendingExpense, BigDecimal remainingBudget,
			long pendingClaims, long approvedClaims, long rejectedClaims, double utilizationPercentage) {
		this.department = department;
		this.month = month;
		this.year = year;
		this.monthlyBudget = monthlyBudget;
		this.totalApprovedExpense = totalApprovedExpense;
		this.totalPendingExpense = totalPendingExpense;
		this.remainingBudget = remainingBudget;
		this.pendingClaims = pendingClaims;
		this.approvedClaims = approvedClaims;
		this.rejectedClaims = rejectedClaims;
		this.utilizationPercentage = utilizationPercentage;
	}

	public Department getDepartment() {
		return department;
	}

	public Integer getMonth() {
		return month;
	}

	public Integer getYear() {
		return year;
	}

	public BigDecimal getMonthlyBudget() {
		return monthlyBudget;
	}

	public BigDecimal getTotalApprovedExpense() {
		return totalApprovedExpense;
	}

	public BigDecimal getTotalPendingExpense() {
		return totalPendingExpense;
	}

	public BigDecimal getRemainingBudget() {
		return remainingBudget;
	}

	public long getPendingClaims() {
		return pendingClaims;
	}

	public long getApprovedClaims() {
		return approvedClaims;
	}

	public long getRejectedClaims() {
		return rejectedClaims;
	}

	public double getUtilizationPercentage() {
		return utilizationPercentage;
	}
}