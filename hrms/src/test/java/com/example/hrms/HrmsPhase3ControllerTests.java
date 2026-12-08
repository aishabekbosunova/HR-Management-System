package com.example.hrms;

import com.example.hrms.dto.attendance.ClockInRequest;
import com.example.hrms.dto.auth.LoginRequest;
import com.example.hrms.dto.auth.RegisterRequest;
import com.example.hrms.dto.leave.LeaveRequestCreate;
import com.example.hrms.dto.shift.ShiftRequest;
import com.example.hrms.entity.Department;
import com.example.hrms.entity.Employee;
import com.example.hrms.entity.User;
import com.example.hrms.entity.enums.EmployeeStatus;
import com.example.hrms.entity.enums.LeaveType;
import com.example.hrms.entity.enums.Role;
import com.example.hrms.entity.enums.WorkType;
import com.example.hrms.repository.DepartmentRepository;
import com.example.hrms.repository.EmployeeRepository;
import com.example.hrms.repository.UserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@org.springframework.test.context.ActiveProfiles("test")
@org.springframework.transaction.annotation.Transactional
public class HrmsPhase3ControllerTests {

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
    private PasswordEncoder passwordEncoder;

    private final ObjectMapper objectMapper = new ObjectMapper()
            .registerModule(new com.fasterxml.jackson.datatype.jsr310.JavaTimeModule());

    private String adminToken;
    private String managerToken;
    private String employeeToken;

    private Long managerEmployeeId;
    private Long targetEmployeeId;
    private Long deptId;

    @BeforeEach
    public void setup() throws Exception {
        this.mockMvc = MockMvcBuilders.webAppContextSetup(this.webApplicationContext)
                .apply(org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity())
                .build();

        // Seed data for clean integration test run
        departmentRepository.deleteAll();
        employeeRepository.deleteAll();
        userRepository.deleteAll();

        // 1. Create Users
        User adminUser = User.builder()
                .username("admin_p3")
                .email("admin3@example.com")
                .password(passwordEncoder.encode("admin123"))
                .role(Role.ADMIN)
                .enabled(true)
                .build();
        userRepository.save(adminUser);

        User managerUser = User.builder()
                .username("manager_p3")
                .email("manager3@example.com")
                .password(passwordEncoder.encode("manager123"))
                .role(Role.MANAGER)
                .enabled(true)
                .build();
        userRepository.save(managerUser);

        User empUser = User.builder()
                .username("employee_p3")
                .email("emp3@example.com")
                .password(passwordEncoder.encode("emp123"))
                .role(Role.EMPLOYEE)
                .enabled(true)
                .build();
        userRepository.save(empUser);

        // 2. Create Department
        Department department = Department.builder()
                .name("R&D")
                .build();
        Department savedDept = departmentRepository.save(department);
        this.deptId = savedDept.getId();

        // 3. Create Manager Employee Profile
        Employee managerEmployee = Employee.builder()
                .firstName("Alice")
                .lastName("Smith")
                .position("R&D Manager")
                .department(savedDept)
                .hireDate(LocalDate.now().minusYears(2))
                .salary(new BigDecimal("150000.00"))
                .status(EmployeeStatus.ACTIVE)
                .user(managerUser)
                .build();
        Employee savedManager = employeeRepository.save(managerEmployee);
        this.managerEmployeeId = savedManager.getId();

        // Link manager as department manager
        savedDept.setManager(savedManager);
        departmentRepository.save(savedDept);

        // 4. Create Employee Profile
        Employee regularEmployee = Employee.builder()
                .firstName("Bob")
                .lastName("Jones")
                .position("Software Engineer")
                .department(savedDept)
                .hireDate(LocalDate.now().minusMonths(6))
                .salary(new BigDecimal("90000.00"))
                .status(EmployeeStatus.ACTIVE)
                .user(empUser)
                .build();
        Employee savedEmployee = employeeRepository.save(regularEmployee);
        this.targetEmployeeId = savedEmployee.getId();

        // Get tokens
        adminToken = "Bearer " + acquireToken("admin_p3", "admin123");
        managerToken = "Bearer " + acquireToken("manager_p3", "manager123");
        employeeToken = "Bearer " + acquireToken("employee_p3", "emp123");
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
    public void testLeaveRequestFlow() throws Exception {
        // 1. Submit leave request as Employee
        LeaveRequestCreate request = new LeaveRequestCreate();
        request.setStartDate(LocalDate.now().plusDays(5));
        request.setEndDate(LocalDate.now().plusDays(10));
        request.setType(LeaveType.VACATION);
        request.setComments("Summer vacation");

        SecurityContextHolder.clearContext();
        MvcResult submitResult = mockMvc.perform(post("/api/leaves")
                        .header("Authorization", employeeToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andExpect(jsonPath("$.comments").value("Summer vacation"))
                .andReturn();

        Long leaveId = objectMapper.readTree(submitResult.getResponse().getContentAsString()).get("id").asLong();

        // 2. Fetch pending requests as Manager
        SecurityContextHolder.clearContext();
        mockMvc.perform(get("/api/leaves/pending")
                        .header("Authorization", managerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(leaveId))
                .andExpect(jsonPath("$[0].employeeName").value("Bob Jones"));

        // 3. Approve leave request as Manager
        SecurityContextHolder.clearContext();
        mockMvc.perform(put("/api/leaves/" + leaveId + "/approve")
                        .header("Authorization", managerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("APPROVED"))
                .andExpect(jsonPath("$.reviewedByName").value("Alice Smith"));

        // 4. Verify status as Employee
        SecurityContextHolder.clearContext();
        mockMvc.perform(get("/api/leaves/me")
                        .header("Authorization", employeeToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].status").value("APPROVED"));
    }

    @Test
    public void testAttendanceFlow() throws Exception {
        // 1. Clock in as Employee
        ClockInRequest request = new ClockInRequest();
        request.setWorkType(WorkType.REMOTE);

        SecurityContextHolder.clearContext();
        mockMvc.perform(post("/api/attendance/clock-in")
                        .header("Authorization", employeeToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.clockIn").isNotEmpty())
                .andExpect(jsonPath("$.workType").value("REMOTE"));

        // Double clock-in should fail
        SecurityContextHolder.clearContext();
        mockMvc.perform(post("/api/attendance/clock-in")
                        .header("Authorization", employeeToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest()); // Or 500 depending on exception handling

        // 2. Clock out as Employee
        SecurityContextHolder.clearContext();
        mockMvc.perform(post("/api/attendance/clock-out")
                        .header("Authorization", employeeToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.clockOut").isNotEmpty());

        // 3. Fetch attendance report as Manager
        SecurityContextHolder.clearContext();
        mockMvc.perform(get("/api/attendance/report")
                        .header("Authorization", managerToken)
                        .param("employeeId", targetEmployeeId.toString())
                        .param("startDate", LocalDate.now().toString())
                        .param("endDate", LocalDate.now().toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].workType").value("REMOTE"))
                .andExpect(jsonPath("$[0].clockOut").isNotEmpty());
    }

    @Test
    public void testShiftSchedulingFlow() throws Exception {
        // 1. Create shift as Manager for Employee
        ShiftRequest request = new ShiftRequest();
        request.setEmployeeId(targetEmployeeId);
        request.setDate(LocalDate.now().plusDays(1));
        request.setStartTime(LocalTime.of(9, 0));
        request.setEndTime(LocalTime.of(18, 0));

        SecurityContextHolder.clearContext();
        mockMvc.perform(post("/api/shifts")
                        .header("Authorization", managerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.startTime").value("09:00:00"))
                .andExpect(jsonPath("$.endTime").value("18:00:00"));

        // 2. Get shift details as Employee
        SecurityContextHolder.clearContext();
        mockMvc.perform(get("/api/shifts")
                        .header("Authorization", employeeToken)
                        .param("employeeId", targetEmployeeId.toString())
                        .param("startDate", LocalDate.now().toString())
                        .param("endDate", LocalDate.now().plusDays(2).toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].startTime").value("09:00:00"))
                .andExpect(jsonPath("$[0].endTime").value("18:00:00"));
    }
}
