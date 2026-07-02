package com.example.demo.repository;

import com.example.demo.entity.DepartmentBudget;
import com.example.demo.enums.Department;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface DepartmentBudgetRepository extends JpaRepository<DepartmentBudget, Long> {
	Optional<DepartmentBudget> findByDepartmentAndMonthAndYear(Department department, Integer month, Integer year);

	boolean existsByDepartmentAndMonthAndYear(Department department, Integer month, Integer year);
}