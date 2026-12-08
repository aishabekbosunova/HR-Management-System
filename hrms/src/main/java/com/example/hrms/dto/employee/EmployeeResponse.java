package com.example.hrms.dto.employee;

import com.example.hrms.entity.enums.EmployeeStatus;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
@Builder
public class EmployeeResponse {
    private Long id;
    private Long userId;
    private String username;
    private String email;
    private String firstName;
    private String lastName;
    private String position;
    private Long departmentId;
    private String departmentName;
    private LocalDate hireDate;
    private BigDecimal salary;
    private String contractNumber;
    private LocalDate contractStartDate;
    private LocalDate contractEndDate;
    private String phone;
    private String emergencyContactName;
    private String emergencyContactPhone;
    private EmployeeStatus status;
}
