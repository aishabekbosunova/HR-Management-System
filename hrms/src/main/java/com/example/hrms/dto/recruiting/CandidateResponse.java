package com.example.hrms.dto.recruiting;

import com.example.hrms.entity.enums.CandidateStatus;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Builder
public class CandidateResponse {
    private Long id;
    private String firstName;
    private String lastName;
    private String email;
    private String phone;
    private String resumeUrl;
    private CandidateStatus status;
    private Long vacancyId;
    private String vacancyTitle;
}
