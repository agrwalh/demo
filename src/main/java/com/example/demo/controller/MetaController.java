package com.example.demo.controller;

import com.example.demo.enums.ClaimStatus;
import com.example.demo.enums.Department;
import com.example.demo.enums.ExpenseCategory;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.Map;

@RestController
@RequestMapping("/api/meta")
public class MetaController {
	@GetMapping
	public Map<String, Object> getMeta() {
		return Map.of("departments", Department.values(), "categories", ExpenseCategory.values(), "statuses",
				ClaimStatus.values());
	}
}