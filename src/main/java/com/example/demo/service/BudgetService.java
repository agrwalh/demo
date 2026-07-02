package com.example.demo.service;

import com.example.demo.dto.BudgetRequest;
import com.example.demo.entity.DepartmentBudget;
import com.example.demo.enums.ClaimStatus;
import com.example.demo.exception.BadRequestException;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.DepartmentBudgetRepository;
import com.example.demo.repository.ExpenseClaimRepository;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;
import java.time.YearMonth;

@Service
public class BudgetService {
	private final DepartmentBudgetRepository budgetRepository;
	private final ExpenseClaimRepository claimRepository;

	public BudgetService(DepartmentBudgetRepository budgetRepository, ExpenseClaimRepository claimRepository) {
		this.budgetRepository = budgetRepository;
		this.claimRepository = claimRepository;
	}

	public DepartmentBudget createBudget(BudgetRequest request) {
		if (budgetRepository.existsByDepartmentAndMonthAndYear(request.getDepartment(), request.getMonth(),
				request.getYear())) {
			throw new BadRequestException("Budget already exists for this department, month and year");
		}
		DepartmentBudget budget = new DepartmentBudget();
		budget.setDepartment(request.getDepartment());
		budget.setMonth(request.getMonth());
		budget.setYear(request.getYear());
		budget.setBudgetAmount(request.getBudgetAmount());
		return budgetRepository.save(budget);
	}

	public List<DepartmentBudget> getBudgets() {
		return budgetRepository.findAll().stream().sorted(Comparator.comparing(DepartmentBudget::getYear).reversed()
				.thenComparing(DepartmentBudget::getMonth).reversed()).toList();
	}

	public DepartmentBudget updateBudget(Long id, BudgetRequest request) {
		DepartmentBudget budget = budgetRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Budget not found"));
		budgetRepository.findByDepartmentAndMonthAndYear(request.getDepartment(), request.getMonth(), request.getYear())
				.filter(existing -> !existing.getId().equals(id)).ifPresent(existing -> {
					throw new BadRequestException("Budget already exists for this department, month and year");
				});
		YearMonth ym = YearMonth.of(request.getYear(), request.getMonth());
		BigDecimal approvedExpense = claimRepository.sumAmountByDepartmentStatusAndDateRange(request.getDepartment(),
				ClaimStatus.APPROVED, ym.atDay(1), ym.atEndOfMonth());
		if (request.getBudgetAmount().compareTo(approvedExpense) < 0) {
			throw new BadRequestException("Budget cannot be less than already approved expenses ₹" + approvedExpense);
		}
		budget.setDepartment(request.getDepartment());
		budget.setMonth(request.getMonth());
		budget.setYear(request.getYear());
		budget.setBudgetAmount(request.getBudgetAmount());
		return budgetRepository.save(budget);
	}

	public void deleteBudget(Long id) {
		DepartmentBudget budget = budgetRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Budget not found"));
		YearMonth ym = YearMonth.of(budget.getYear(), budget.getMonth());
		if (claimRepository.existsByDepartmentAndStatusAndExpenseDateBetween(budget.getDepartment(), ClaimStatus.APPROVED,
				ym.atDay(1), ym.atEndOfMonth())) {
			throw new BadRequestException("Cannot delete budget because approved claims exist for this department and month");
		}
		budgetRepository.deleteById(id);
	}
}