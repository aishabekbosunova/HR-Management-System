package com.example.hrms.service;

import com.example.hrms.dto.leave.LeaveRequestCreate;
import com.example.hrms.dto.leave.LeaveRequestResponse;
import com.example.hrms.entity.Department;
import com.example.hrms.entity.Employee;
import com.example.hrms.entity.LeaveRequest;
import com.example.hrms.entity.User;
import com.example.hrms.entity.enums.LeaveStatus;
import com.example.hrms.entity.enums.Role;
import com.example.hrms.repository.DepartmentRepository;
import com.example.hrms.repository.EmployeeRepository;
import com.example.hrms.repository.LeaveRequestRepository;
import com.example.hrms.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class LeaveService {

    private final LeaveRequestRepository leaveRequestRepository;
    private final EmployeeRepository employeeRepository;
    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;

    @Transactional
    public LeaveRequestResponse createLeaveRequest(LeaveRequestCreate request, String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        Employee employee = employeeRepository.findByUserId(user.getId())
                .orElseThrow(() -> new IllegalArgumentException("Employee profile not found for user: " + username));

        if (request.getStartDate().isAfter(request.getEndDate())) {
            throw new IllegalArgumentException("Start date cannot be after end date");
        }

        LeaveRequest leaveRequest = LeaveRequest.builder()
                .employee(employee)
                .startDate(request.getStartDate())
                .endDate(request.getEndDate())
                .type(request.getType())
                .status(LeaveStatus.PENDING)
                .comments(request.getComments())
                .build();

        LeaveRequest saved = leaveRequestRepository.save(leaveRequest);
        return mapToResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<LeaveRequestResponse> getMyLeaveRequests(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        Employee employee = employeeRepository.findByUserId(user.getId())
                .orElseThrow(() -> new IllegalArgumentException("Employee profile not found for user: " + username));

        return leaveRequestRepository.findByEmployeeId(employee.getId()).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<LeaveRequestResponse> getPendingLeaveRequests(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        if (user.getRole() == Role.ADMIN || user.getRole() == Role.HR_MANAGER) {
            return leaveRequestRepository.findByStatus(LeaveStatus.PENDING).stream()
                    .map(this::mapToResponse)
                    .collect(Collectors.toList());
        } else if (user.getRole() == Role.MANAGER) {
            Employee employee = employeeRepository.findByUserId(user.getId())
                    .orElseThrow(() -> new IllegalArgumentException("Employee profile not found for user: " + username));

            // Find departments managed by this employee
            List<Department> managedDepartments = departmentRepository.findAll().stream()
                    .filter(d -> d.getManager() != null && d.getManager().getId().equals(employee.getId()))
                    .collect(Collectors.toList());

            List<LeaveRequest> pendingRequests = new ArrayList<>();
            for (Department dept : managedDepartments) {
                pendingRequests.addAll(leaveRequestRepository.findByEmployeeDepartmentIdAndStatus(dept.getId(), LeaveStatus.PENDING));
            }

            return pendingRequests.stream()
                    .map(this::mapToResponse)
                    .collect(Collectors.toList());
        }

        return List.of();
    }

    @Transactional
    public LeaveRequestResponse approveLeaveRequest(Long id, String reviewerUsername) {
        return processLeaveRequest(id, reviewerUsername, LeaveStatus.APPROVED);
    }

    @Transactional
    public LeaveRequestResponse rejectLeaveRequest(Long id, String reviewerUsername) {
        return processLeaveRequest(id, reviewerUsername, LeaveStatus.REJECTED);
    }

    private LeaveRequestResponse processLeaveRequest(Long id, String reviewerUsername, LeaveStatus newStatus) {
        LeaveRequest leaveRequest = leaveRequestRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Leave request not found"));

        if (leaveRequest.getStatus() != LeaveStatus.PENDING) {
            throw new IllegalArgumentException("Leave request is already processed");
        }

        User reviewerUser = userRepository.findByUsername(reviewerUsername)
                .orElseThrow(() -> new IllegalArgumentException("Reviewer user not found"));

        Employee reviewerEmployee = employeeRepository.findByUserId(reviewerUser.getId()).orElse(null);

        // Verify authority
        if (reviewerUser.getRole() == Role.MANAGER) {
            if (reviewerEmployee == null) {
                throw new SecurityException("Reviewer does not have an employee profile");
            }
            Employee requestEmployee = leaveRequest.getEmployee();
            if (requestEmployee.getDepartment() == null) {
                throw new SecurityException("Employee is not assigned to any department");
            }
            Department dept = requestEmployee.getDepartment();
            if (dept.getManager() == null || !dept.getManager().getId().equals(reviewerEmployee.getId())) {
                throw new SecurityException("You do not manage the department of this employee");
            }
        } else if (reviewerUser.getRole() != Role.ADMIN && reviewerUser.getRole() != Role.HR_MANAGER) {
            throw new SecurityException("Only Admin, HR Manager, or the department Manager can review leave requests");
        }

        leaveRequest.setStatus(newStatus);
        leaveRequest.setReviewedBy(reviewerEmployee);

        LeaveRequest updated = leaveRequestRepository.save(leaveRequest);
        return mapToResponse(updated);
    }

    private LeaveRequestResponse mapToResponse(LeaveRequest request) {
        return LeaveRequestResponse.builder()
                .id(request.getId())
                .employeeId(request.getEmployee().getId())
                .employeeName(request.getEmployee().getFirstName() + " " + request.getEmployee().getLastName())
                .startDate(request.getStartDate())
                .endDate(request.getEndDate())
                .type(request.getType())
                .status(request.getStatus())
                .comments(request.getComments())
                .reviewedById(request.getReviewedBy() != null ? request.getReviewedBy().getId() : null)
                .reviewedByName(request.getReviewedBy() != null ?
                        request.getReviewedBy().getFirstName() + " " + request.getReviewedBy().getLastName() : null)
                .build();
    }
}
