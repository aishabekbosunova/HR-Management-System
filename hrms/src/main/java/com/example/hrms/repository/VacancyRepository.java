package com.example.hrms.repository;

import com.example.hrms.entity.Vacancy;
import com.example.hrms.entity.enums.VacancyStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface VacancyRepository extends JpaRepository<Vacancy, Long> {
    List<Vacancy> findByDepartmentId(Long departmentId);
    List<Vacancy> findByStatus(VacancyStatus status);
}
