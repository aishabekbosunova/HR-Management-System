package com.example.hrms.dto.attendance;

import com.example.hrms.entity.enums.WorkType;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ClockInRequest {
    @NotNull(message = "Work type is required")
    private WorkType workType;
}
