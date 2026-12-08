package com.example.hrms.controller.recruiting;

import com.example.hrms.dto.recruiting.InterviewRequest;
import com.example.hrms.dto.recruiting.InterviewResponse;
import com.example.hrms.service.RecruitingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/interviews")
@RequiredArgsConstructor
public class InterviewController {

    private final RecruitingService recruitingService;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public ResponseEntity<InterviewResponse> scheduleInterview(@Valid @RequestBody InterviewRequest request) {
        return ResponseEntity.ok(recruitingService.scheduleInterview(request));
    }

    @PutMapping("/{id}/feedback")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER', 'MANAGER')")
    public ResponseEntity<InterviewResponse> submitFeedback(
            @PathVariable Long id,
            @RequestParam String feedback,
            @RequestParam Integer score) {
        return ResponseEntity.ok(recruitingService.submitInterviewFeedback(id, feedback, score));
    }

    @GetMapping("/candidate/{candidateId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public ResponseEntity<List<InterviewResponse>> getInterviewsForCandidate(@PathVariable Long candidateId) {
        return ResponseEntity.ok(recruitingService.getInterviewsForCandidate(candidateId));
    }
}
