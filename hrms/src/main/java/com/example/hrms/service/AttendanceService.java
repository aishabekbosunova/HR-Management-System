package com.example.hrms.service;

import com.example.hrms.dto.attendance.AttendanceResponse;
import com.example.hrms.entity.Attendance;
import com.example.hrms.entity.Department;
import com.example.hrms.entity.Employee;
import com.example.hrms.entity.User;
import com.example.hrms.entity.enums.Role;
import com.example.hrms.entity.enums.WorkType;
import com.example.hrms.repository.AttendanceRepository;
import com.example.hrms.repository.EmployeeRepository;
import com.example.hrms.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final EmployeeRepository employeeRepository;
    private final UserRepository userRepository;

    @Transactional
    public AttendanceResponse clockIn(String username, WorkType workType) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        Employee employee = employeeRepository.findByUserId(user.getId())
                .orElseThrow(() -> new IllegalArgumentException("Employee profile not found for user: " + username));

        LocalDate today = LocalDate.now();
        if (attendanceRepository.findByEmployeeIdAndDate(employee.getId(), today).isPresent()) {
            throw new IllegalArgumentException("Already clocked in today");
        }

        Attendance attendance = Attendance.builder()
                .employee(employee)
                .date(today)
                .clockIn(LocalDateTime.now())
                .workType(workType)
                .build();

        Attendance saved = attendanceRepository.save(attendance);
        return mapToResponse(saved);
    }

    @Transactional
    public AttendanceResponse clockOut(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        Employee employee = employeeRepository.findByUserId(user.getId())
                .orElseThrow(() -> new IllegalArgumentException("Employee profile not found for user: " + username));

        LocalDate today = LocalDate.now();
        Attendance attendance = attendanceRepository.findByEmployeeIdAndDate(employee.getId(), today)
                .orElseThrow(() -> new IllegalArgumentException("No clock-in record found for today"));

        if (attendance.getClockOut() != null) {
            throw new IllegalArgumentException("Already clocked out today");
        }

        attendance.setClockOut(LocalDateTime.now());
        Attendance saved = attendanceRepository.save(attendance);
        return mapToResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<AttendanceResponse> getAttendanceReport(Long employeeId, LocalDate startDate, LocalDate endDate, String username) {
        User requester = userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("Requester user not found"));

        Employee targetEmployee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new IllegalArgumentException("Employee not found"));

        // Access checks
        if (requester.getRole() == Role.EMPLOYEE) {
            Employee requesterEmployee = employeeRepository.findByUserId(requester.getId())
                    .orElseThrow(() -> new IllegalArgumentException("Requester employee profile not found"));
            if (!requesterEmployee.getId().equals(employeeId)) {
                throw new SecurityException("You can only view your own attendance report");
            }
        } else if (requester.getRole() == Role.MANAGER) {
            Employee requesterEmployee = employeeRepository.findByUserId(requester.getId())
                    .orElseThrow(() -> new IllegalArgumentException("Requester employee profile not found"));
            Department dept = targetEmployee.getDepartment();
            if (dept == null || dept.getManager() == null || !dept.getManager().getId().equals(requesterEmployee.getId())) {
                throw new SecurityException("You can only view attendance reports for employees in your department");
            }
        } else if (requester.getRole() != Role.ADMIN && requester.getRole() != Role.HR_MANAGER) {
            throw new SecurityException("Invalid role permissions for attendance reports");
        }

        return attendanceRepository.findByEmployeeIdAndDateBetween(employeeId, startDate, endDate).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    private AttendanceResponse mapToResponse(Attendance attendance) {
        return AttendanceResponse.builder()
                .id(attendance.getId())
                .employeeId(attendance.getEmployee().getId())
                .employeeName(attendance.getEmployee().getFirstName() + " " + attendance.getEmployee().getLastName())
                .date(attendance.getDate())
                .clockIn(attendance.getClockIn())
                .clockOut(attendance.getClockOut())
                .workType(attendance.getWorkType())
                .build();
    }
}
