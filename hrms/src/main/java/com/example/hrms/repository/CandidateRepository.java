package com.example.hrms.repository;

import com.example.hrms.entity.Candidate;
import com.example.hrms.entity.enums.CandidateStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CandidateRepository extends JpaRepository<Candidate, Long> {
    List<Candidate> findByVacancyId(Long vacancyId);
    List<Candidate> findByStatus(CandidateStatus status);
}
