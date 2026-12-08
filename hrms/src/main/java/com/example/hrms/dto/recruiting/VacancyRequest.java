package com.example.hrms.dto.recruiting;

import com.example.hrms.entity.enums.VacancyStatus;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class VacancyRequest {

    @NotBlank(message = "Title is required")
    private String title;

    @NotBlank(message = "Description is required")
    private String description;

    private Long departmentId;

    private VacancyStatus status;
}
