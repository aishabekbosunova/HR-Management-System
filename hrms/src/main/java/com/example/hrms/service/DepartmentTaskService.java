package com.example.hrms.service;

import com.example.hrms.dto.task.DepartmentTaskRequest;
import com.example.hrms.dto.task.DepartmentTaskResponse;
import com.example.hrms.entity.Department;
import com.example.hrms.entity.DepartmentTask;
import com.example.hrms.entity.Employee;
import com.example.hrms.entity.User;
import com.example.hrms.entity.enums.Role;
import com.example.hrms.repository.DepartmentRepository;
import com.example.hrms.repository.DepartmentTaskRepository;
import com.example.hrms.repository.EmployeeRepository;
import com.example.hrms.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DepartmentTaskService {

    private final DepartmentTaskRepository departmentTaskRepository;
    private final DepartmentRepository departmentRepository;
    private final EmployeeRepository employeeRepository;
    private final UserRepository userRepository;

    @Transactional
    public DepartmentTaskResponse createTask(DepartmentTaskRequest request, String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        Department department = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new IllegalArgumentException("Department not found"));

        // Validate authority
        if (user.getRole() == Role.MANAGER) {
            Employee managerEmp = employeeRepository.findByUserId(user.getId())
                    .orElseThrow(() -> new IllegalArgumentException("Manager employee profile not found"));
            if (department.getManager() == null || !department.getManager().getId().equals(managerEmp.getId())) {
                throw new SecurityException("You can only assign tasks to your own department");
            }
        } else if (user.getRole() != Role.ADMIN && user.getRole() != Role.HR_MANAGER) {
            throw new SecurityException("Only Admin, HR Manager, or Department Manager can create tasks");
        }

        Employee assignedEmployee = null;
        if (request.getAssignedToId() != null) {
            assignedEmployee = employeeRepository.findById(request.getAssignedToId())
                    .orElseThrow(() -> new IllegalArgumentException("Assigned employee not found"));
            if (assignedEmployee.getDepartment() == null || !assignedEmployee.getDepartment().getId().equals(department.getId())) {
                throw new IllegalArgumentException("Employee must belong to the department of the task");
            }
        }

        DepartmentTask task = DepartmentTask.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .department(department)
                .assignedTo(assignedEmployee)
                .dueDate(request.getDueDate())
                .isCompleted(false)
                .build();

        DepartmentTask saved = departmentTaskRepository.save(task);
        return mapToResponse(saved);
    }

    @Transactional
    public DepartmentTaskResponse completeTask(Long taskId, String username) {
        DepartmentTask task = departmentTaskRepository.findById(taskId)
                .orElseThrow(() -> new IllegalArgumentException("Task not found"));

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        Employee employee = employeeRepository.findByUserId(user.getId()).orElse(null);

        // Validate authority to complete
        if (user.getRole() == Role.EMPLOYEE) {
            if (employee == null || task.getAssignedTo() == null || !task.getAssignedTo().getId().equals(employee.getId())) {
                throw new SecurityException("You can only complete tasks assigned to you");
            }
        } else if (user.getRole() == Role.MANAGER) {
            if (employee == null) {
                throw new SecurityException("Manager employee profile not found");
            }
            Department dept = task.getDepartment();
            if (dept.getManager() == null || !dept.getManager().getId().equals(employee.getId())) {
                throw new SecurityException("You can only complete tasks for departments you manage");
            }
        } else if (user.getRole() != Role.ADMIN && user.getRole() != Role.HR_MANAGER) {
            throw new SecurityException("Insufficient permissions to complete this task");
        }

        task.setCompleted(true);
        DepartmentTask saved = departmentTaskRepository.save(task);
        return mapToResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<DepartmentTaskResponse> getTasksByDepartment(Long departmentId, String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        Department department = departmentRepository.findById(departmentId)
                .orElseThrow(() -> new IllegalArgumentException("Department not found"));

        // Validate authority to read
        if (user.getRole() == Role.EMPLOYEE) {
            Employee employee = employeeRepository.findByUserId(user.getId())
                    .orElseThrow(() -> new IllegalArgumentException("Employee profile not found"));
            if (employee.getDepartment() == null || !employee.getDepartment().getId().equals(departmentId)) {
                throw new SecurityException("You can only view tasks of your own department");
            }
        } else if (user.getRole() == Role.MANAGER) {
            Employee employee = employeeRepository.findByUserId(user.getId())
                    .orElseThrow(() -> new IllegalArgumentException("Employee profile not found"));
            if (department.getManager() == null || !department.getManager().getId().equals(employee.getId())) {
                throw new SecurityException("You can only view tasks of departments you manage");
            }
        } else if (user.getRole() != Role.ADMIN && user.getRole() != Role.HR_MANAGER) {
            throw new SecurityException("Insufficient permissions to view department tasks");
        }

        return departmentTaskRepository.findByDepartmentId(departmentId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    private DepartmentTaskResponse mapToResponse(DepartmentTask task) {
        return DepartmentTaskResponse.builder()
                .id(task.getId())
                .title(task.getTitle())
                .description(task.getDescription())
                .departmentId(task.getDepartment().getId())
                .departmentName(task.getDepartment().getName())
                .assignedToId(task.getAssignedTo() != null ? task.getAssignedTo().getId() : null)
                .assignedToName(task.getAssignedTo() != null ?
                        task.getAssignedTo().getFirstName() + " " + task.getAssignedTo().getLastName() : null)
                .isCompleted(task.isCompleted())
                .dueDate(task.getDueDate())
                .build();
    }
}
