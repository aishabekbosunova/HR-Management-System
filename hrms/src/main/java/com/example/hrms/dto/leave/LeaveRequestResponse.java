package com.example.hrms.dto.leave;

import com.example.hrms.entity.enums.LeaveStatus;
import com.example.hrms.entity.enums.LeaveType;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
@Builder
public class LeaveRequestResponse {
    private Long id;
    private Long employeeId;
    private String employeeName;
    private LocalDate startDate;
    private LocalDate endDate;
    private LeaveType type;
    private LeaveStatus status;
    private String comments;
    private Long reviewedById;
    private String reviewedByName;
}
