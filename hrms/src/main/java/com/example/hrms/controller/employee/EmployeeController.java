package com.example.hrms.controller.employee;

import com.example.hrms.dto.employee.EmployeeRequest;
import com.example.hrms.dto.employee.EmployeeResponse;
import com.example.hrms.security.UserDetailsImpl;
import com.example.hrms.service.EmployeeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/employees")
@RequiredArgsConstructor
public class EmployeeController {

    private final EmployeeService employeeService;

    private UserDetailsImpl getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof UserDetailsImpl)) {
            throw new AccessDeniedException("User not authenticated");
        }
        return (UserDetailsImpl) auth.getPrincipal();
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public ResponseEntity<EmployeeResponse> createEmployee(@Valid @RequestBody EmployeeRequest request) {
        return ResponseEntity.ok(employeeService.createEmployee(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public ResponseEntity<EmployeeResponse> updateEmployee(
            @PathVariable Long id, 
            @Valid @RequestBody EmployeeRequest request) {
        return ResponseEntity.ok(employeeService.updateEmployee(id, request));
    }

    @GetMapping("/me")
    public ResponseEntity<EmployeeResponse> getMyProfile() {
        UserDetailsImpl currentUser = getCurrentUser();
        return ResponseEntity.ok(employeeService.getEmployeeByUserId(currentUser.getId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<EmployeeResponse> getEmployee(@PathVariable Long id) {
        UserDetailsImpl currentUser = getCurrentUser();
        EmployeeResponse employee = employeeService.getEmployee(id);

        boolean isAdminOrHr = currentUser.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN") || a.getAuthority().equals("ROLE_HR_MANAGER"));

        if (isAdminOrHr) {
            return ResponseEntity.ok(employee);
        }

        boolean isManager = currentUser.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_MANAGER"));

        if (isManager) {
            try {
                EmployeeResponse managerEmp = employeeService.getEmployeeByUserId(currentUser.getId());
                if (managerEmp.getDepartmentId() != null && managerEmp.getDepartmentId().equals(employee.getDepartmentId())) {
                    return ResponseEntity.ok(employee);
                }
            } catch (Exception ignored) {
            }
        }

        if (employee.getUserId() != null && employee.getUserId().equals(currentUser.getId())) {
            return ResponseEntity.ok(employee);
        }

        throw new AccessDeniedException("Access denied: You are not authorized to view this profile.");
    }

    @GetMapping
    public ResponseEntity<List<EmployeeResponse>> getAllEmployees(@RequestParam(required = false) Long departmentId) {
        UserDetailsImpl currentUser = getCurrentUser();
        boolean isAdminOrHr = currentUser.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN") || a.getAuthority().equals("ROLE_HR_MANAGER"));

        if (isAdminOrHr) {
            if (departmentId != null) {
                return ResponseEntity.ok(employeeService.getEmployeesByDepartment(departmentId));
            }
            return ResponseEntity.ok(employeeService.getAllEmployees());
        }

        boolean isManager = currentUser.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_MANAGER"));

        if (isManager) {
            try {
                EmployeeResponse managerEmp = employeeService.getEmployeeByUserId(currentUser.getId());
                if (managerEmp.getDepartmentId() != null) {
                    if (departmentId == null || departmentId.equals(managerEmp.getDepartmentId())) {
                        return ResponseEntity.ok(employeeService.getEmployeesByDepartment(managerEmp.getDepartmentId()));
                    }
                }
            } catch (Exception ignored) {
            }
        }

        throw new AccessDeniedException("Access denied: You do not have permissions to list employees.");
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteEmployee(@PathVariable Long id) {
        employeeService.deleteEmployee(id);
        return ResponseEntity.noContent().build();
    }
}
