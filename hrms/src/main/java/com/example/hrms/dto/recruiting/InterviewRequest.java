package com.example.hrms.dto.recruiting;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public class InterviewRequest {

    @NotNull(message = "Candidate ID is required")
    private Long candidateId;

    @NotNull(message = "Interview date is required")
    private LocalDateTime interviewDate;

    private String feedback;
    private Integer score;
    private Long interviewerId;
}
