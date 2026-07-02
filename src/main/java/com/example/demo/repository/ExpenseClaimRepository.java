package com.example.demo.repository;

import com.example.demo.entity.ExpenseClaim;
import com.example.demo.enums.ClaimStatus;
import com.example.demo.enums.Department;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.time.LocalDate;

public interface ExpenseClaimRepository
		extends JpaRepository<ExpenseClaim, Long>, JpaSpecificationExecutor<ExpenseClaim> {
	long countByExpenseDateBetween(LocalDate startDate, LocalDate endDate);

	long countByDepartmentAndStatusAndExpenseDateBetween(Department department, ClaimStatus status, LocalDate startDate,
			LocalDate endDate);

	@Query("select coalesce(sum(c.amount), 0) from ExpenseClaim c where c.department = :department and c.status = :status and c.expenseDate between :startDate and :endDate")
	BigDecimal sumAmountByDepartmentStatusAndDateRange(@Param("department") Department department,
			@Param("status") ClaimStatus status, @Param("startDate") LocalDate startDate,
			@Param("endDate") LocalDate endDate);

	boolean existsByDepartmentAndStatusAndExpenseDateBetween(Department department, ClaimStatus status, LocalDate startDate,
			LocalDate endDate);
}