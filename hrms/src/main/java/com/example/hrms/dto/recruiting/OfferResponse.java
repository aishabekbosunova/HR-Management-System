package com.example.hrms.dto.recruiting;

import com.example.hrms.entity.enums.OfferStatus;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
@Builder
public class OfferResponse {
    private Long id;
    private Long candidateId;
    private String candidateName;
    private Long vacancyId;
    private String vacancyTitle;
    private BigDecimal salaryOffered;
    private LocalDate startDate;
    private OfferStatus status;
}
