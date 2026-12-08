package com.example.hrms.controller.recruiting;

import com.example.hrms.dto.recruiting.VacancyRequest;
import com.example.hrms.dto.recruiting.VacancyResponse;
import com.example.hrms.entity.enums.VacancyStatus;
import com.example.hrms.service.RecruitingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/vacancies")
@RequiredArgsConstructor
public class VacancyController {

    private final RecruitingService recruitingService;

    @GetMapping
    public ResponseEntity<List<VacancyResponse>> getVacancies(@RequestParam(required = false) VacancyStatus status) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        boolean isHrOrAdmin = auth != null && auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN") || a.getAuthority().equals("ROLE_HR_MANAGER"));

        if (!isHrOrAdmin) {
            // Anonymous/public users and regular employees can only see OPEN vacancies
            return ResponseEntity.ok(recruitingService.getVacancies(VacancyStatus.OPEN));
        }

        return ResponseEntity.ok(recruitingService.getVacancies(status));
    }

    @GetMapping("/{id}")
    public ResponseEntity<VacancyResponse> getVacancy(@PathVariable Long id) {
        VacancyResponse vacancy = recruitingService.getVacancyById(id);
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        boolean isHrOrAdmin = auth != null && auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN") || a.getAuthority().equals("ROLE_HR_MANAGER"));

        if (!isHrOrAdmin && vacancy.getStatus() != VacancyStatus.OPEN) {
            throw new AccessDeniedException("Access denied: This vacancy is not public");
        }

        return ResponseEntity.ok(vacancy);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public ResponseEntity<VacancyResponse> createVacancy(@Valid @RequestBody VacancyRequest request) {
        return ResponseEntity.ok(recruitingService.createVacancy(request));
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public ResponseEntity<VacancyResponse> updateVacancyStatus(
            @PathVariable Long id, 
            @RequestParam VacancyStatus status) {
        return ResponseEntity.ok(recruitingService.updateVacancyStatus(id, status));
    }
}
