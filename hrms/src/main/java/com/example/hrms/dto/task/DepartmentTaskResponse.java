package com.example.hrms.dto.task;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
@Builder
public class DepartmentTaskResponse {
    private Long id;
    private String title;
    private String description;
    private Long departmentId;
    private String departmentName;
    private Long assignedToId;
    private String assignedToName;
    private boolean isCompleted;
    private LocalDate dueDate;
}
