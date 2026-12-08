package com.example.hrms.dto.recruiting;

import com.example.hrms.entity.enums.VacancyStatus;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@Builder
public class VacancyResponse {
    private Long id;
    private String title;
    private String description;
    private Long departmentId;
    private String departmentName;
    private VacancyStatus status;
    private LocalDateTime createdAt;
}
