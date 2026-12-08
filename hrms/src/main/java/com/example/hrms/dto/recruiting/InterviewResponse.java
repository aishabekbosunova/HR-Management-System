package com.example.hrms.dto.recruiting;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@Builder
public class InterviewResponse {
    private Long id;
    private Long candidateId;
    private String candidateName;
    private Long vacancyId;
    private String vacancyTitle;
    private LocalDateTime interviewDate;
    private String feedback;
    private Integer score;
    private Long interviewerId;
    private String interviewerName;
}
