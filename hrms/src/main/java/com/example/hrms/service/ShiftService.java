package com.example.hrms.service;

import com.example.hrms.dto.shift.ShiftRequest;
import com.example.hrms.dto.shift.ShiftResponse;
import com.example.hrms.entity.Department;
import com.example.hrms.entity.Employee;
import com.example.hrms.entity.Shift;
import com.example.hrms.entity.User;
import com.example.hrms.entity.enums.Role;
import com.example.hrms.repository.EmployeeRepository;
import com.example.hrms.repository.ShiftRepository;
import com.example.hrms.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ShiftService {

    private final ShiftRepository shiftRepository;
    private final EmployeeRepository employeeRepository;
    private final UserRepository userRepository;

    @Transactional
    public ShiftResponse createShift(ShiftRequest request, String schedulerUsername) {
        User scheduler = userRepository.findByUsername(schedulerUsername)
                .orElseThrow(() -> new IllegalArgumentException("Scheduler user not found"));

        Employee targetEmployee = employeeRepository.findById(request.getEmployeeId())
                .orElseThrow(() -> new IllegalArgumentException("Target employee not found"));

        // Access checks
        if (scheduler.getRole() == Role.MANAGER) {
            Employee schedulerEmployee = employeeRepository.findByUserId(scheduler.getId())
                    .orElseThrow(() -> new IllegalArgumentException("Scheduler employee profile not found"));
            Department dept = targetEmployee.getDepartment();
            if (dept == null || dept.getManager() == null || !dept.getManager().getId().equals(schedulerEmployee.getId())) {
                throw new SecurityException("You can only assign shifts to employees in your department");
            }
        } else if (scheduler.getRole() != Role.ADMIN && scheduler.getRole() != Role.HR_MANAGER) {
            throw new SecurityException("Only Admin, HR Manager, or Department Manager can assign shifts");
        }

        if (request.getStartTime().isAfter(request.getEndTime())) {
            throw new IllegalArgumentException("Shift start time must be before end time");
        }

        // Check if shift already exists for this date, if so update it, else create
        Optional<Shift> existing = shiftRepository.findByEmployeeIdAndDate(targetEmployee.getId(), request.getDate());
        Shift shift;
        if (existing.isPresent()) {
            shift = existing.get();
            shift.setStartTime(request.getStartTime());
            shift.setEndTime(request.getEndTime());
        } else {
            shift = Shift.builder()
                    .employee(targetEmployee)
                    .date(request.getDate())
                    .startTime(request.getStartTime())
                    .endTime(request.getEndTime())
                    .build();
        }

        Shift saved = shiftRepository.save(shift);
        return mapToResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<ShiftResponse> getEmployeeShifts(Long employeeId, LocalDate startDate, LocalDate endDate, String username) {
        User requester = userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("Requester user not found"));

        Employee targetEmployee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new IllegalArgumentException("Employee not found"));

        // Access checks
        if (requester.getRole() == Role.EMPLOYEE) {
            Employee requesterEmployee = employeeRepository.findByUserId(requester.getId())
                    .orElseThrow(() -> new IllegalArgumentException("Requester employee profile not found"));
            if (!requesterEmployee.getId().equals(employeeId)) {
                throw new SecurityException("You can only view your own shifts");
            }
        } else if (requester.getRole() == Role.MANAGER) {
            Employee requesterEmployee = employeeRepository.findByUserId(requester.getId())
                    .orElseThrow(() -> new IllegalArgumentException("Requester employee profile not found"));
            Department dept = targetEmployee.getDepartment();
            if (dept == null || dept.getManager() == null || !dept.getManager().getId().equals(requesterEmployee.getId())) {
                throw new SecurityException("You can only view shifts for employees in your department");
            }
        } else if (requester.getRole() != Role.ADMIN && requester.getRole() != Role.HR_MANAGER) {
            throw new SecurityException("Invalid role permissions for viewing shifts");
        }

        return shiftRepository.findByEmployeeIdAndDateBetween(employeeId, startDate, endDate).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    private ShiftResponse mapToResponse(Shift shift) {
        return ShiftResponse.builder()
                .id(shift.getId())
                .employeeId(shift.getEmployee().getId())
                .employeeName(shift.getEmployee().getFirstName() + " " + shift.getEmployee().getLastName())
                .date(shift.getDate())
                .startTime(shift.getStartTime())
                .endTime(shift.getEndTime())
                .build();
    }
}
