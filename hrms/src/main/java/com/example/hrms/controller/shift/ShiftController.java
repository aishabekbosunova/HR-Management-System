package com.example.hrms.controller.shift;

import com.example.hrms.dto.shift.ShiftRequest;
import com.example.hrms.dto.shift.ShiftResponse;
import com.example.hrms.security.UserDetailsImpl;
import com.example.hrms.service.ShiftService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/shifts")
@RequiredArgsConstructor
public class ShiftController {

    private final ShiftService shiftService;

    private UserDetailsImpl getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof UserDetailsImpl)) {
            throw new AccessDeniedException("User not authenticated");
        }
        return (UserDetailsImpl) auth.getPrincipal();
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER', 'MANAGER')")
    public ResponseEntity<ShiftResponse> createShift(@Valid @RequestBody ShiftRequest request) {
        UserDetailsImpl currentUser = getCurrentUser();
        return ResponseEntity.ok(shiftService.createShift(request, currentUser.getUsername()));
    }

    @GetMapping
    public ResponseEntity<List<ShiftResponse>> getEmployeeShifts(
            @RequestParam Long employeeId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        UserDetailsImpl currentUser = getCurrentUser();
        return ResponseEntity.ok(shiftService.getEmployeeShifts(employeeId, startDate, endDate, currentUser.getUsername()));
    }
}
