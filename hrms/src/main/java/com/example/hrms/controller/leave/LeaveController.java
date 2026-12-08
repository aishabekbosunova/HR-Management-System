package com.example.hrms.controller.leave;

import com.example.hrms.dto.leave.LeaveRequestCreate;
import com.example.hrms.dto.leave.LeaveRequestResponse;
import com.example.hrms.security.UserDetailsImpl;
import com.example.hrms.service.LeaveService;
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
@RequestMapping("/api/leaves")
@RequiredArgsConstructor
public class LeaveController {

    private final LeaveService leaveService;

    private UserDetailsImpl getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof UserDetailsImpl)) {
            throw new AccessDeniedException("User not authenticated");
        }
        return (UserDetailsImpl) auth.getPrincipal();
    }

    @PostMapping
    public ResponseEntity<LeaveRequestResponse> createLeaveRequest(@Valid @RequestBody LeaveRequestCreate request) {
        UserDetailsImpl currentUser = getCurrentUser();
        return ResponseEntity.ok(leaveService.createLeaveRequest(request, currentUser.getUsername()));
    }

    @GetMapping("/me")
    public ResponseEntity<List<LeaveRequestResponse>> getMyLeaveRequests() {
        UserDetailsImpl currentUser = getCurrentUser();
        return ResponseEntity.ok(leaveService.getMyLeaveRequests(currentUser.getUsername()));
    }

    @GetMapping("/pending")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER', 'MANAGER')")
    public ResponseEntity<List<LeaveRequestResponse>> getPendingLeaveRequests() {
        UserDetailsImpl currentUser = getCurrentUser();
        return ResponseEntity.ok(leaveService.getPendingLeaveRequests(currentUser.getUsername()));
    }

    @PutMapping("/{id}/approve")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER', 'MANAGER')")
    public ResponseEntity<LeaveRequestResponse> approveLeaveRequest(@PathVariable Long id) {
        UserDetailsImpl currentUser = getCurrentUser();
        return ResponseEntity.ok(leaveService.approveLeaveRequest(id, currentUser.getUsername()));
    }

    @PutMapping("/{id}/reject")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER', 'MANAGER')")
    public ResponseEntity<LeaveRequestResponse> rejectLeaveRequest(@PathVariable Long id) {
        UserDetailsImpl currentUser = getCurrentUser();
        return ResponseEntity.ok(leaveService.rejectLeaveRequest(id, currentUser.getUsername()));
    }
}
