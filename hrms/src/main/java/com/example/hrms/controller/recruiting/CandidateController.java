package com.example.hrms.controller.recruiting;

import com.example.hrms.dto.recruiting.CandidateResponse;
import com.example.hrms.entity.enums.CandidateStatus;
import com.example.hrms.service.RecruitingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/candidates")
@RequiredArgsConstructor
public class CandidateController {

    private final RecruitingService recruitingService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<CandidateResponse> applyCandidate(
            @RequestParam("firstName") String firstName,
            @RequestParam("lastName") String lastName,
            @RequestParam("email") String email,
            @RequestParam(value = "phone", required = false) String phone,
            @RequestParam("vacancyId") Long vacancyId,
            @RequestParam(value = "resume", required = false) MultipartFile resume) {

        CandidateResponse response = recruitingService.applyCandidate(firstName, lastName, email, phone, vacancyId, resume);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/vacancy/{vacancyId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public ResponseEntity<List<CandidateResponse>> getCandidatesByVacancy(@PathVariable Long vacancyId) {
        return ResponseEntity.ok(recruitingService.getCandidatesByVacancy(vacancyId));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public ResponseEntity<CandidateResponse> getCandidateById(@PathVariable Long id) {
        return ResponseEntity.ok(recruitingService.getCandidateById(id));
    }

    @GetMapping("/{id}/resume")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public ResponseEntity<org.springframework.core.io.Resource> downloadResume(@PathVariable Long id) {
        org.springframework.core.io.Resource resume = recruitingService.getCandidateResume(id);
        String extension = com.example.hrms.service.FileStorageService.getExtension(resume.getFilename());
        MediaType mediaType = switch (extension) {
            case "pdf" -> MediaType.APPLICATION_PDF;
            case "docx" -> MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.wordprocessingml.document");
            case "doc" -> MediaType.parseMediaType("application/msword");
            default -> MediaType.APPLICATION_OCTET_STREAM;
        };
        String disposition = "pdf".equals(extension) ? "inline" : "attachment";
        return ResponseEntity.ok()
                .contentType(mediaType)
                .header(org.springframework.http.HttpHeaders.CONTENT_DISPOSITION,
                        disposition + "; filename=\"resume-" + id + (extension.isEmpty() ? "" : "." + extension) + "\"")
                .body(resume);
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public ResponseEntity<CandidateResponse> updateCandidateStatus(
            @PathVariable Long id, 
            @RequestParam CandidateStatus status) {
        return ResponseEntity.ok(recruitingService.updateCandidateStatus(id, status));
    }
}
