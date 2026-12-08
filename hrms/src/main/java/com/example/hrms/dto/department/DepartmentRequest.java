package com.example.hrms.dto.department;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class DepartmentRequest {
    @NotBlank(message = "Department name is required")
    private String name;
    
    private Long parentId;
    private Long managerId;
}
