package com.example.hrms;

import com.example.hrms.dto.auth.LoginRequest;
import com.example.hrms.dto.recruiting.InterviewRequest;
import com.example.hrms.dto.recruiting.OfferRequest;
import com.example.hrms.dto.recruiting.VacancyRequest;
import com.example.hrms.entity.Department;
import com.example.hrms.entity.Employee;
import com.example.hrms.entity.User;
import com.example.hrms.entity.enums.EmployeeStatus;
import com.example.hrms.entity.enums.OfferStatus;
import com.example.hrms.entity.enums.Role;
import com.example.hrms.entity.enums.VacancyStatus;
import com.example.hrms.repository.*;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@org.springframework.test.context.ActiveProfiles("test")
@org.springframework.transaction.annotation.Transactional
public class HrmsPhase4ControllerTests {

    private MockMvc mockMvc;

    @Autowired
    private WebApplicationContext webApplicationContext;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EmployeeRepository employeeRepository;

    @Autowired
    private DepartmentRepository departmentRepository;

    @Autowired
    private VacancyRepository vacancyRepository;

    @Autowired
    private CandidateRepository candidateRepository;

    @Autowired
    private InterviewRepository interviewRepository;

    @Autowired
    private OfferRepository offerRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private final ObjectMapper objectMapper = new ObjectMapper()
            .registerModule(new com.fasterxml.jackson.datatype.jsr310.JavaTimeModule());

    private String adminToken;
    private String managerToken;
    private Long managerEmployeeId;
    private Long deptId;

    @BeforeEach
    public void setup() throws Exception {
        this.mockMvc = MockMvcBuilders.webAppContextSetup(this.webApplicationContext)
                .apply(org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity())
                .build();

        // Clean tables
        offerRepository.deleteAll();
        interviewRepository.deleteAll();
        candidateRepository.deleteAll();
        vacancyRepository.deleteAll();
        employeeRepository.deleteAll();
        departmentRepository.deleteAll();
        userRepository.deleteAll();

        // 1. Create Users
        User adminUser = User.builder()
                .username("admin_p4")
                .email("admin4@example.com")
                .password(passwordEncoder.encode("admin123"))
                .role(Role.ADMIN)
                .enabled(true)
                .build();
        userRepository.save(adminUser);

        User managerUser = User.builder()
                .username("manager_p4")
                .email("manager4@example.com")
                .password(passwordEncoder.encode("manager123"))
                .role(Role.MANAGER)
                .enabled(true)
                .build();
        userRepository.save(managerUser);

        // 2. Create Department
        Department department = Department.builder()
                .name("HR Dept")
                .build();
        Department savedDept = departmentRepository.save(department);
        this.deptId = savedDept.getId();

        // 3. Create Manager Employee Profile
        Employee managerEmployee = Employee.builder()
                .firstName("Sarah")
                .lastName("Conner")
                .position("HR Lead")
                .department(savedDept)
                .hireDate(LocalDate.now().minusYears(3))
                .salary(new BigDecimal("120000.00"))
                .status(EmployeeStatus.ACTIVE)
                .user(managerUser)
                .build();
        Employee savedManager = employeeRepository.save(managerEmployee);
        this.managerEmployeeId = savedManager.getId();

        savedDept.setManager(savedManager);
        departmentRepository.save(savedDept);

        // Get tokens
        adminToken = "Bearer " + acquireToken("admin_p4", "admin123");
        managerToken = "Bearer " + acquireToken("manager_p4", "manager123");
    }

    private String acquireToken(String username, String password) throws Exception {
        SecurityContextHolder.clearContext();
        LoginRequest request = new LoginRequest();
        request.setUsername(username);
        request.setPassword(password);

        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andReturn();

        return objectMapper.readTree(result.getResponse().getContentAsString()).get("token").asText();
    }

    @Test
    public void testVacancyLifecycle() throws Exception {
        // 1. Create Vacancy as DRAFT
        VacancyRequest req = new VacancyRequest();
        req.setTitle("Java Developer");
        req.setDescription("Experience with Spring Boot");
        req.setDepartmentId(deptId);
        req.setStatus(VacancyStatus.DRAFT);

        SecurityContextHolder.clearContext();
        MvcResult res = mockMvc.perform(post("/api/vacancies")
                        .header("Authorization", adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("DRAFT"))
                .andReturn();

        Long vacancyId = objectMapper.readTree(res.getResponse().getContentAsString()).get("id").asLong();

        // 2. Fetch vacancies as anonymous public user - should NOT return the DRAFT vacancy
        SecurityContextHolder.clearContext();
        mockMvc.perform(get("/api/vacancies"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));

        // 3. Update Vacancy status to OPEN
        SecurityContextHolder.clearContext();
        mockMvc.perform(put("/api/vacancies/" + vacancyId + "/status")
                        .header("Authorization", adminToken)
                        .param("status", "OPEN"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("OPEN"));

        // 4. Fetch vacancies as anonymous public user - should now return the OPEN vacancy
        SecurityContextHolder.clearContext();
        mockMvc.perform(get("/api/vacancies"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].title").value("Java Developer"));
    }

    @Test
    public void testCandidateApplicationAndATS() throws Exception {
        // 1. Setup an OPEN vacancy
        VacancyRequest req = new VacancyRequest();
        req.setTitle("QA Engineer");
        req.setDescription("Automation testing skills");
        req.setDepartmentId(deptId);
        req.setStatus(VacancyStatus.OPEN);

        SecurityContextHolder.clearContext();
        MvcResult res = mockMvc.perform(post("/api/vacancies")
                        .header("Authorization", adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andReturn();

        Long vacancyId = objectMapper.readTree(res.getResponse().getContentAsString()).get("id").asLong();

        // 2. Public candidate application with resume upload
        MockMultipartFile resumeFile = new MockMultipartFile(
                "resume",
                "john_doe_resume.pdf",
                "application/pdf",
                "%PDF-1.4 Dummy Resume Content".getBytes()
        );

        SecurityContextHolder.clearContext();
        MvcResult applyRes = mockMvc.perform(MockMvcRequestBuilders.multipart("/api/candidates")
                        .file(resumeFile)
                        .param("firstName", "John")
                        .param("lastName", "Doe")
                        .param("email", "john.doe@example.com")
                        .param("phone", "+12345678")
                        .param("vacancyId", vacancyId.toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.firstName").value("John"))
                .andExpect(jsonPath("$.status").value("APPLIED"))
                .andExpect(jsonPath("$.resumeUrl").value(org.hamcrest.Matchers.startsWith("uploads/resumes/")))
                .andReturn();

        Long candidateId = objectMapper.readTree(applyRes.getResponse().getContentAsString()).get("id").asLong();

        // 2a. Non-PDF resumes are rejected
        MockMultipartFile notPdf = new MockMultipartFile(
                "resume", "virus.exe", "application/octet-stream", "MZ...".getBytes());
        mockMvc.perform(MockMvcRequestBuilders.multipart("/api/candidates")
                        .file(notPdf)
                        .param("firstName", "Eve")
                        .param("lastName", "Bad")
                        .param("email", "eve@example.com")
                        .param("vacancyId", vacancyId.toString()))
                .andExpect(status().isBadRequest());

        // 2b. Anonymous users cannot download resumes
        mockMvc.perform(get("/api/candidates/" + candidateId + "/resume"))
                .andExpect(status().isUnauthorized());

        // 3. HR schedules an interview
        InterviewRequest interviewReq = new InterviewRequest();
        interviewReq.setCandidateId(candidateId);
        interviewReq.setInterviewDate(LocalDateTime.now().plusDays(2));
        interviewReq.setInterviewerId(managerEmployeeId);

        SecurityContextHolder.clearContext();
        MvcResult interviewRes = mockMvc.perform(post("/api/interviews")
                        .header("Authorization", adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(interviewReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.interviewerName").value("Sarah Conner"))
                .andReturn();

        Long interviewId = objectMapper.readTree(interviewRes.getResponse().getContentAsString()).get("id").asLong();

        // Verify candidate status automatically updated to INTERVIEW
        SecurityContextHolder.clearContext();
        mockMvc.perform(get("/api/candidates/" + candidateId)
                        .header("Authorization", adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("INTERVIEW"));

        // 4. Manager submits interview feedback
        SecurityContextHolder.clearContext();
        mockMvc.perform(put("/api/interviews/" + interviewId + "/feedback")
                        .header("Authorization", managerToken)
                        .param("feedback", "Excellent coding skills")
                        .param("score", "5"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.feedback").value("Excellent coding skills"))
                .andExpect(jsonPath("$.score").value(5));

        // 5. HR generates a Job Offer
        OfferRequest offerReq = new OfferRequest();
        offerReq.setCandidateId(candidateId);
        offerReq.setSalaryOffered(new BigDecimal("100000.00"));
        offerReq.setStartDate(LocalDate.now().plusWeeks(2));

        SecurityContextHolder.clearContext();
        MvcResult offerRes = mockMvc.perform(post("/api/offers")
                        .header("Authorization", adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(offerReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.salaryOffered").value(100000.00))
                .andExpect(jsonPath("$.status").value("SENT"))
                .andReturn();

        Long offerId = objectMapper.readTree(offerRes.getResponse().getContentAsString()).get("id").asLong();

        // Verify candidate status automatically updated to OFFER
        SecurityContextHolder.clearContext();
        mockMvc.perform(get("/api/candidates/" + candidateId)
                        .header("Authorization", adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("OFFER"));

        // 6. Offer Accepted
        SecurityContextHolder.clearContext();
        mockMvc.perform(put("/api/offers/" + offerId + "/status")
                        .header("Authorization", adminToken)
                        .param("status", "ACCEPTED"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ACCEPTED"));
    }
}
