package com.example.demo.service;

import com.example.demo.dto.ExpenseClaimRequest;
import com.example.demo.dto.FinanceSummaryResponse;
import com.example.demo.dto.ReviewRequest;
import com.example.demo.entity.DepartmentBudget;
import com.example.demo.entity.ExpenseClaim;
import com.example.demo.enums.ClaimStatus;
import com.example.demo.enums.Department;
import com.example.demo.enums.ExpenseCategory;
import com.example.demo.exception.BadRequestException;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.DepartmentBudgetRepository;
import com.example.demo.repository.ExpenseClaimRepository;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.List;

@Service
public class ExpenseClaimService {
	private final ExpenseClaimRepository claimRepository;
	private final DepartmentBudgetRepository budgetRepository;

	public ExpenseClaimService(ExpenseClaimRepository claimRepository, DepartmentBudgetRepository budgetRepository) {
		this.claimRepository = claimRepository;
		this.budgetRepository = budgetRepository;
	}

	public ExpenseClaim submitClaim(ExpenseClaimRequest request) {
		if (request.getExpenseDate().isAfter(LocalDate.now())) {
			throw new BadRequestException("Expense date cannot be in the future");
		}
		ExpenseClaim claim = new ExpenseClaim();
		claim.setEmployeeName(request.getEmployeeName().trim());
		claim.setDepartment(request.getDepartment());
		claim.setExpenseCategory(request.getExpenseCategory());
		claim.setAmount(request.getAmount());
		claim.setExpenseDate(request.getExpenseDate());
		claim.setDescription(request.getDescription().trim());
		claim.setStatus(ClaimStatus.PENDING);
		claim.setClaimReference(generateReference(request.getExpenseDate()));
		return claimRepository.save(claim);
	}

	public List<ExpenseClaim> getClaims(Department department, Integer month, Integer year, ClaimStatus status,
			ExpenseCategory category, String search) {
		Specification<ExpenseClaim> spec = (root, query, cb) -> {
			List<Predicate> predicates = new ArrayList<>();
			if (department != null)
				predicates.add(cb.equal(root.get("department"), department));
			if (status != null)
				predicates.add(cb.equal(root.get("status"), status));
			if (category != null)
				predicates.add(cb.equal(root.get("expenseCategory"), category));
			if (month != null && year != null) {
				YearMonth ym = YearMonth.of(year, month);
				predicates.add(cb.between(root.get("expenseDate"), ym.atDay(1), ym.atEndOfMonth()));
			}
			if (search != null && !search.isBlank()) {
				String pattern = "%" + search.toLowerCase() + "%";
				predicates.add(cb.or(cb.like(cb.lower(root.get("employeeName")), pattern),
						cb.like(cb.lower(root.get("claimReference")), pattern)));
			}
			return cb.and(predicates.toArray(new Predicate[0]));
		};
		return claimRepository.findAll(spec, Sort.by(Sort.Direction.DESC, "createdAt"));
	}

	public ExpenseClaim getClaim(Long id) {
		return claimRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Expense claim not found"));
	}

	public ExpenseClaim approveClaim(Long id, ReviewRequest request) {
		ExpenseClaim claim = getClaim(id);
		ensurePending(claim);
		YearMonth ym = YearMonth.from(claim.getExpenseDate());
		DepartmentBudget budget = budgetRepository
				.findByDepartmentAndMonthAndYear(claim.getDepartment(), ym.getMonthValue(), ym.getYear())
				.orElseThrow(() -> new BadRequestException(
						"Cannot approve claim. Budget not configured for this department and month."));
		BigDecimal approvedTotal = approvedTotal(claim.getDepartment(), ym);
		BigDecimal afterApproval = approvedTotal.add(claim.getAmount());
		if (afterApproval.compareTo(budget.getBudgetAmount()) > 0) {
			BigDecimal exceededBy = afterApproval.subtract(budget.getBudgetAmount());
			throw new BadRequestException("Cannot approve claim. Budget exceeded by ₹" + exceededBy);
		}
		claim.setStatus(ClaimStatus.APPROVED);
		claim.setReviewRemark(request == null ? null : request.getReviewRemark());
		claim.setReviewedAt(LocalDateTime.now());
		return claimRepository.save(claim);
	}

	public ExpenseClaim rejectClaim(Long id, ReviewRequest request) {
		ExpenseClaim claim = getClaim(id);
		ensurePending(claim);
		if (request == null || request.getReviewRemark() == null || request.getReviewRemark().isBlank()) {
			throw new BadRequestException("Review remark is required when rejecting a claim");
		}
		if (request.getReviewRemark().trim().length() < 5 || request.getReviewRemark().trim().length() > 500) {
			throw new BadRequestException("Rejection remark must be between 5 and 500 characters");
		}
		claim.setStatus(ClaimStatus.REJECTED);
		claim.setReviewRemark(request.getReviewRemark().trim());
		claim.setReviewedAt(LocalDateTime.now());
		return claimRepository.save(claim);
	}

	public FinanceSummaryResponse getSummary(Department department, Integer month, Integer year) {
		YearMonth ym = YearMonth.of(year, month);
		DepartmentBudget budget = budgetRepository.findByDepartmentAndMonthAndYear(department, month, year)
				.orElse(null);
		BigDecimal monthlyBudget = budget == null ? BigDecimal.ZERO : budget.getBudgetAmount();
		BigDecimal approved = approvedTotal(department, ym);
		BigDecimal pending = sumTotal(department, ClaimStatus.PENDING, ym);
		BigDecimal remaining = monthlyBudget.subtract(approved);
		long pendingCount = count(department, ClaimStatus.PENDING, ym);
		long approvedCount = count(department, ClaimStatus.APPROVED, ym);
		long rejectedCount = count(department, ClaimStatus.REJECTED, ym);
		double utilization = monthlyBudget.compareTo(BigDecimal.ZERO) == 0 ? 0
				: approved.multiply(BigDecimal.valueOf(100)).divide(monthlyBudget, 2, RoundingMode.HALF_UP)
						.doubleValue();
		return new FinanceSummaryResponse(department, month, year, monthlyBudget, approved, pending, remaining,
				pendingCount, approvedCount, rejectedCount, utilization);
	}

	private void ensurePending(ExpenseClaim claim) {
		if (claim.getStatus() != ClaimStatus.PENDING) {
			throw new BadRequestException("Only pending claims can be approved or rejected");
		}
	}

	private BigDecimal approvedTotal(Department department, YearMonth ym) {
		return sumTotal(department, ClaimStatus.APPROVED, ym);
	}

	private BigDecimal sumTotal(Department department, ClaimStatus status, YearMonth ym) {
		return claimRepository.sumAmountByDepartmentStatusAndDateRange(department, status, ym.atDay(1),
				ym.atEndOfMonth());
	}

	private long count(Department department, ClaimStatus status, YearMonth ym) {
		return claimRepository.countByDepartmentAndStatusAndExpenseDateBetween(department, status, ym.atDay(1),
				ym.atEndOfMonth());
	}

	private String generateReference(LocalDate expenseDate) {
		YearMonth ym = YearMonth.from(expenseDate);
		long sequence = claimRepository.countByExpenseDateBetween(ym.atDay(1), ym.atEndOfMonth()) + 1;
		return String.format("EXP-%d%02d-%04d", ym.getYear(), ym.getMonthValue(), sequence);
	}
}