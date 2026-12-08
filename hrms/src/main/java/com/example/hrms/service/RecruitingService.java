package com.example.hrms.service;

import com.example.hrms.dto.recruiting.*;
import com.example.hrms.entity.*;
import com.example.hrms.entity.enums.*;
import com.example.hrms.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RecruitingService {

    private final VacancyRepository vacancyRepository;
    private final CandidateRepository candidateRepository;
    private final InterviewRepository interviewRepository;
    private final OfferRepository offerRepository;
    private final DepartmentRepository departmentRepository;
    private final EmployeeRepository employeeRepository;
    private final FileStorageService fileStorageService;

    // --- Vacancy Logic ---

    @Transactional
    public VacancyResponse createVacancy(VacancyRequest request) {
        Department department = null;
        if (request.getDepartmentId() != null) {
            department = departmentRepository.findById(request.getDepartmentId())
                    .orElseThrow(() -> new IllegalArgumentException("Department not found"));
        }

        Vacancy vacancy = Vacancy.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .department(department)
                .status(request.getStatus() != null ? request.getStatus() : VacancyStatus.DRAFT)
                .build();

        Vacancy saved = vacancyRepository.save(vacancy);
        return mapToVacancyResponse(saved);
    }

    @Transactional
    public VacancyResponse updateVacancyStatus(Long id, VacancyStatus status) {
        Vacancy vacancy = vacancyRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Vacancy not found"));
        vacancy.setStatus(status);
        Vacancy saved = vacancyRepository.save(vacancy);
        return mapToVacancyResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<VacancyResponse> getVacancies(VacancyStatus status) {
        List<Vacancy> list = (status != null) ? vacancyRepository.findByStatus(status) : vacancyRepository.findAll();
        return list.stream().map(this::mapToVacancyResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public VacancyResponse getVacancyById(Long id) {
        Vacancy vacancy = vacancyRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Vacancy not found"));
        return mapToVacancyResponse(vacancy);
    }

    // --- Candidate Logic ---

    @Transactional
    public CandidateResponse applyCandidate(String firstName, String lastName, String email, String phone, Long vacancyId, MultipartFile resumeFile) {
        Vacancy vacancy = vacancyRepository.findById(vacancyId)
                .orElseThrow(() -> new IllegalArgumentException("Vacancy not found"));

        if (vacancy.getStatus() != VacancyStatus.OPEN) {
            throw new IllegalStateException("Cannot apply to a vacancy that is not OPEN");
        }

        String resumeUrl = fileStorageService.storeFile(resumeFile);

        Candidate candidate = Candidate.builder()
                .firstName(firstName)
                .lastName(lastName)
                .email(email)
                .phone(phone)
                .resumeUrl(resumeUrl)
                .vacancy(vacancy)
                .status(CandidateStatus.APPLIED)
                .build();

        Candidate saved = candidateRepository.save(candidate);
        return mapToCandidateResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<CandidateResponse> getCandidatesByVacancy(Long vacancyId) {
        return candidateRepository.findByVacancyId(vacancyId).stream()
                .map(this::mapToCandidateResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public CandidateResponse updateCandidateStatus(Long id, CandidateStatus status) {
        Candidate candidate = candidateRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Candidate not found"));
        candidate.setStatus(status);
        Candidate saved = candidateRepository.save(candidate);
        return mapToCandidateResponse(saved);
    }

    @Transactional(readOnly = true)
    public CandidateResponse getCandidateById(Long id) {
        Candidate candidate = candidateRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Candidate not found"));
        return mapToCandidateResponse(candidate);
    }

    @Transactional(readOnly = true)
    public org.springframework.core.io.Resource getCandidateResume(Long id) {
        Candidate candidate = candidateRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Candidate not found"));
        return fileStorageService.loadFile(candidate.getResumeUrl());
    }

    // --- Interview Logic ---

    @Transactional
    public InterviewResponse scheduleInterview(InterviewRequest request) {
        Candidate candidate = candidateRepository.findById(request.getCandidateId())
                .orElseThrow(() -> new IllegalArgumentException("Candidate not found"));

        Employee interviewer = null;
        if (request.getInterviewerId() != null) {
            interviewer = employeeRepository.findById(request.getInterviewerId())
                    .orElseThrow(() -> new IllegalArgumentException("Interviewer not found"));
        }

        Interview interview = Interview.builder()
                .candidate(candidate)
                .vacancy(candidate.getVacancy())
                .interviewDate(request.getInterviewDate())
                .feedback(request.getFeedback())
                .score(request.getScore())
                .interviewer(interviewer)
                .build();

        Interview saved = interviewRepository.save(interview);

        // Progress candidate status to INTERVIEW if applicable
        if (candidate.getStatus() == CandidateStatus.APPLIED || candidate.getStatus() == CandidateStatus.SCREENING) {
            candidate.setStatus(CandidateStatus.INTERVIEW);
            candidateRepository.save(candidate);
        }

        return mapToInterviewResponse(saved);
    }

    @Transactional
    public InterviewResponse submitInterviewFeedback(Long id, String feedback, Integer score) {
        Interview interview = interviewRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Interview not found"));

        interview.setFeedback(feedback);
        interview.setScore(score);
        Interview saved = interviewRepository.save(interview);

        return mapToInterviewResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<InterviewResponse> getInterviewsForCandidate(Long candidateId) {
        return interviewRepository.findByCandidateId(candidateId).stream()
                .map(this::mapToInterviewResponse)
                .collect(Collectors.toList());
    }

    // --- Offer Logic ---

    @Transactional
    public OfferResponse createOffer(OfferRequest request) {
        Candidate candidate = candidateRepository.findById(request.getCandidateId())
                .orElseThrow(() -> new IllegalArgumentException("Candidate not found"));

        // Check if candidate already has an offer
        Optional<Offer> existing = offerRepository.findByCandidateId(candidate.getId());
        if (existing.isPresent()) {
            throw new IllegalArgumentException("Candidate already has an offer");
        }

        Offer offer = Offer.builder()
                .candidate(candidate)
                .vacancy(candidate.getVacancy())
                .salaryOffered(request.getSalaryOffered())
                .startDate(request.getStartDate())
                .status(OfferStatus.SENT)
                .build();

        Offer saved = offerRepository.save(offer);

        candidate.setStatus(CandidateStatus.OFFER);
        candidateRepository.save(candidate);

        return mapToOfferResponse(saved);
    }

    @Transactional
    public OfferResponse updateOfferStatus(Long id, OfferStatus status) {
        Offer offer = offerRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Offer not found"));

        offer.setStatus(status);
        Offer saved = offerRepository.save(offer);

        if (status == OfferStatus.ACCEPTED) {
            offer.getCandidate().setStatus(CandidateStatus.OFFER); // Or mark as hired if needed
        } else if (status == OfferStatus.DECLINED) {
            offer.getCandidate().setStatus(CandidateStatus.REJECTED);
        }
        candidateRepository.save(offer.getCandidate());

        return mapToOfferResponse(saved);
    }

    @Transactional(readOnly = true)
    public OfferResponse getOfferByCandidateId(Long candidateId) {
        Offer offer = offerRepository.findByCandidateId(candidateId)
                .orElseThrow(() -> new IllegalArgumentException("Offer not found for candidate"));
        return mapToOfferResponse(offer);
    }

    // --- Helper Mappings ---

    private VacancyResponse mapToVacancyResponse(Vacancy vacancy) {
        return VacancyResponse.builder()
                .id(vacancy.getId())
                .title(vacancy.getTitle())
                .description(vacancy.getDescription())
                .departmentId(vacancy.getDepartment() != null ? vacancy.getDepartment().getId() : null)
                .departmentName(vacancy.getDepartment() != null ? vacancy.getDepartment().getName() : null)
                .status(vacancy.getStatus())
                .createdAt(vacancy.getCreatedAt())
                .build();
    }

    private CandidateResponse mapToCandidateResponse(Candidate candidate) {
        return CandidateResponse.builder()
                .id(candidate.getId())
                .firstName(candidate.getFirstName())
                .lastName(candidate.getLastName())
                .email(candidate.getEmail())
                .phone(candidate.getPhone())
                .resumeUrl(candidate.getResumeUrl())
                .status(candidate.getStatus())
                .vacancyId(candidate.getVacancy().getId())
                .vacancyTitle(candidate.getVacancy().getTitle())
                .build();
    }

    private InterviewResponse mapToInterviewResponse(Interview interview) {
        return InterviewResponse.builder()
                .id(interview.getId())
                .candidateId(interview.getCandidate().getId())
                .candidateName(interview.getCandidate().getFirstName() + " " + interview.getCandidate().getLastName())
                .vacancyId(interview.getVacancy().getId())
                .vacancyTitle(interview.getVacancy().getTitle())
                .interviewDate(interview.getInterviewDate())
                .feedback(interview.getFeedback())
                .score(interview.getScore())
                .interviewerId(interview.getInterviewer() != null ? interview.getInterviewer().getId() : null)
                .interviewerName(interview.getInterviewer() != null ?
                        interview.getInterviewer().getFirstName() + " " + interview.getInterviewer().getLastName() : null)
                .build();
    }

    private OfferResponse mapToOfferResponse(Offer offer) {
        return OfferResponse.builder()
                .id(offer.getId())
                .candidateId(offer.getCandidate().getId())
                .candidateName(offer.getCandidate().getFirstName() + " " + offer.getCandidate().getLastName())
                .vacancyId(offer.getVacancy().getId())
                .vacancyTitle(offer.getVacancy().getTitle())
                .salaryOffered(offer.getSalaryOffered())
                .startDate(offer.getStartDate())
                .status(offer.getStatus())
                .build();
    }
}
