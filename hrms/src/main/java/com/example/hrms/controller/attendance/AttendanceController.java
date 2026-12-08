package com.example.hrms.controller.attendance;

import com.example.hrms.dto.attendance.ClockInRequest;
import com.example.hrms.dto.attendance.AttendanceResponse;
import com.example.hrms.security.UserDetailsImpl;
import com.example.hrms.service.AttendanceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/attendance")
@RequiredArgsConstructor
public class AttendanceController {

    private final AttendanceService attendanceService;

    private UserDetailsImpl getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof UserDetailsImpl)) {
            throw new AccessDeniedException("User not authenticated");
        }
        return (UserDetailsImpl) auth.getPrincipal();
    }

    @PostMapping("/clock-in")
    public ResponseEntity<AttendanceResponse> clockIn(@Valid @RequestBody ClockInRequest request) {
        UserDetailsImpl currentUser = getCurrentUser();
        return ResponseEntity.ok(attendanceService.clockIn(currentUser.getUsername(), request.getWorkType()));
    }

    @PostMapping("/clock-out")
    public ResponseEntity<AttendanceResponse> clockOut() {
        UserDetailsImpl currentUser = getCurrentUser();
        return ResponseEntity.ok(attendanceService.clockOut(currentUser.getUsername()));
    }

    @GetMapping("/report")
    public ResponseEntity<List<AttendanceResponse>> getAttendanceReport(
            @RequestParam Long employeeId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        UserDetailsImpl currentUser = getCurrentUser();
        return ResponseEntity.ok(attendanceService.getAttendanceReport(employeeId, startDate, endDate, currentUser.getUsername()));
    }
}
