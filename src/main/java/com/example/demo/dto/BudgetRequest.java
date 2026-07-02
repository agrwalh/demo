package com.example.demo.dto;

import com.example.demo.enums.Department;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public class BudgetRequest {
	@NotNull(message = "Department is required")
	private Department department;
	@NotNull(message = "Month is required")
	@Min(value = 1, message = "Month must be between 1 and 12")
	@Max(value = 12, message = "Month must be between 1 and 12")
	private Integer month;
	@NotNull(message = "Year is required")
	@Min(value = 2000, message = "Year must be valid")
	private Integer year;
	@NotNull(message = "Budget amount is required")
	@DecimalMin(value = "0.01", message = "Monthly budget amount must be greater than zero")
	private BigDecimal budgetAmount;

	public Department getDepartment() {
		return department;
	}

	public void setDepartment(Department department) {
		this.department = department;
	}

	public Integer getMonth() {
		return month;
	}

	public void setMonth(Integer month) {
		this.month = month;
	}

	public Integer getYear() {
		return year;
	}

	public void setYear(Integer year) {
		this.year = year;
	}

	public BigDecimal getBudgetAmount() {
		return budgetAmount;
	}

	public void setBudgetAmount(BigDecimal budgetAmount) {
		this.budgetAmount = budgetAmount;
	}
}