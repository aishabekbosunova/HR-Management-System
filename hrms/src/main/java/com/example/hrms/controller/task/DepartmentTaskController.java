package com.example.hrms.controller.task;

import com.example.hrms.dto.task.DepartmentTaskRequest;
import com.example.hrms.dto.task.DepartmentTaskResponse;
import com.example.hrms.security.UserDetailsImpl;
import com.example.hrms.service.DepartmentTaskService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tasks")
@RequiredArgsConstructor
public class DepartmentTaskController {

    private final DepartmentTaskService departmentTaskService;

    private UserDetailsImpl getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof UserDetailsImpl)) {
            throw new AccessDeniedException("User not authenticated");
        }
        return (UserDetailsImpl) auth.getPrincipal();
    }

    @PostMapping
    public ResponseEntity<DepartmentTaskResponse> createTask(@Valid @RequestBody DepartmentTaskRequest request) {
        UserDetailsImpl currentUser = getCurrentUser();
        return ResponseEntity.ok(departmentTaskService.createTask(request, currentUser.getUsername()));
    }

    @PutMapping("/{id}/complete")
    public ResponseEntity<DepartmentTaskResponse> completeTask(@PathVariable Long id) {
        UserDetailsImpl currentUser = getCurrentUser();
        return ResponseEntity.ok(departmentTaskService.completeTask(id, currentUser.getUsername()));
    }

    @GetMapping("/department/{departmentId}")
    public ResponseEntity<List<DepartmentTaskResponse>> getTasksByDepartment(@PathVariable Long departmentId) {
        UserDetailsImpl currentUser = getCurrentUser();
        return ResponseEntity.ok(departmentTaskService.getTasksByDepartment(departmentId, currentUser.getUsername()));
    }
}
