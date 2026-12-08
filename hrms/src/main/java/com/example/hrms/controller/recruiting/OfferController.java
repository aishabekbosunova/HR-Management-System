package com.example.hrms.controller.recruiting;

import com.example.hrms.dto.recruiting.OfferRequest;
import com.example.hrms.dto.recruiting.OfferResponse;
import com.example.hrms.entity.enums.OfferStatus;
import com.example.hrms.service.RecruitingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/offers")
@RequiredArgsConstructor
public class OfferController {

    private final RecruitingService recruitingService;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public ResponseEntity<OfferResponse> createOffer(@Valid @RequestBody OfferRequest request) {
        return ResponseEntity.ok(recruitingService.createOffer(request));
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public ResponseEntity<OfferResponse> updateOfferStatus(
            @PathVariable Long id,
            @RequestParam OfferStatus status) {
        return ResponseEntity.ok(recruitingService.updateOfferStatus(id, status));
    }

    @GetMapping("/candidate/{candidateId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public ResponseEntity<OfferResponse> getOfferByCandidateId(@PathVariable Long candidateId) {
        return ResponseEntity.ok(recruitingService.getOfferByCandidateId(candidateId));
    }
}
