package com.example.hrms.dto.recruiting;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
public class OfferRequest {

    @NotNull(message = "Candidate ID is required")
    private Long candidateId;

    @NotNull(message = "Salary offered is required")
    private BigDecimal salaryOffered;

    @NotNull(message = "Start date is required")
    private LocalDate startDate;
}
