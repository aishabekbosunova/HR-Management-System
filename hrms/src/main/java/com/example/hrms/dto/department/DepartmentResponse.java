package com.example.hrms.dto.department;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Builder
public class DepartmentResponse {
    private Long id;
    private String name;
    private Long parentId;
    private String parentName;
    private Long managerId;
    private String managerName;
}
