package com.example.hrms.dto.employee;

import com.example.hrms.entity.enums.EmployeeStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
public class EmployeeRequest {
    @NotBlank(message = "First name is required")
    private String firstName;

    @NotBlank(message = "Last name is required")
    private String lastName;

    @NotBlank(message = "Position is required")
    private String position;

    private Long departmentId;

    @NotNull(message = "Hire date is required")
    private LocalDate hireDate;

    private BigDecimal salary;
    private String contractNumber;
    private LocalDate contractStartDate;
    private LocalDate contractEndDate;
    private String phone;
    private String emergencyContactName;
    private String emergencyContactPhone;
    private EmployeeStatus status;
    private Long userId;
}
