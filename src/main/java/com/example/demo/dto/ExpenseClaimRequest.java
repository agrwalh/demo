package com.example.demo.dto;

import com.example.demo.enums.Department;
import com.example.demo.enums.ExpenseCategory;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;

public class ExpenseClaimRequest {
	@NotBlank(message = "Employee name is required")
	@Size(min = 2, max = 100, message = "Employee name must be between 2 and 100 characters")
	@Pattern(regexp = "^[A-Za-z]+(?: [A-Za-z]+)*$", message = "Employee name can contain only alphabets and single spaces")
	private String employeeName;
	@NotNull(message = "Department is required")
	private Department department;
	@NotNull(message = "Expense category is required")
	private ExpenseCategory expenseCategory;
	@NotNull(message = "Amount is required")
	@DecimalMin(value = "0.01", message = "Expense amount must be greater than zero")
	private BigDecimal amount;
	@NotNull(message = "Expense date is required")
	private LocalDate expenseDate;
	@NotBlank(message = "Description is required")
	@Size(min = 10, max = 500, message = "Description must be between 10 and 500 characters")
	private String description;

	public String getEmployeeName() {
		return employeeName;
	}

	public void setEmployeeName(String employeeName) {
		this.employeeName = employeeName;
	}

	public Department getDepartment() {
		return department;
	}

	public void setDepartment(Department department) {
		this.department = department;
	}

	public ExpenseCategory getExpenseCategory() {
		return expenseCategory;
	}

	public void setExpenseCategory(ExpenseCategory expenseCategory) {
		this.expenseCategory = expenseCategory;
	}

	public BigDecimal getAmount() {
		return amount;
	}

	public void setAmount(BigDecimal amount) {
		this.amount = amount;
	}

	public LocalDate getExpenseDate() {
		return expenseDate;
	}

	public void setExpenseDate(LocalDate expenseDate) {
		this.expenseDate = expenseDate;
	}

	public String getDescription() {
		return description;
	}

	public void setDescription(String description) {
		this.description = description;
	}
}