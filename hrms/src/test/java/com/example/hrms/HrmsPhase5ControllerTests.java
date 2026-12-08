package com.example.hrms;

import com.example.hrms.dto.auth.LoginRequest;
import com.example.hrms.dto.task.DepartmentTaskRequest;
import com.example.hrms.entity.Department;
import com.example.hrms.entity.Employee;
import com.example.hrms.entity.User;
import com.example.hrms.entity.enums.EmployeeStatus;
import com.example.hrms.entity.enums.Role;
import com.example.hrms.repository.DepartmentRepository;
import com.example.hrms.repository.DepartmentTaskRepository;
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

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@org.springframework.test.context.ActiveProfiles("test")
@org.springframework.transaction.annotation.Transactional
public class HrmsPhase5ControllerTests {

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
    private DepartmentTaskRepository departmentTaskRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private final ObjectMapper objectMapper = new ObjectMapper()
            .registerModule(new com.fasterxml.jackson.datatype.jsr310.JavaTimeModule());

    private String managerToken;
    private String employeeToken;
    private Long employeeId;
    private Long deptId;

    @BeforeEach
    public void setup() throws Exception {
        this.mockMvc = MockMvcBuilders.webAppContextSetup(this.webApplicationContext)
                .apply(org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity())
                .build();

        // Clear tables
        departmentTaskRepository.deleteAll();
        employeeRepository.deleteAll();
        departmentRepository.deleteAll();
        userRepository.deleteAll();

        // 1. Create Users
        User managerUser = User.builder()
                .username("manager_p5")
                .email("manager5@example.com")
                .password(passwordEncoder.encode("manager123"))
                .role(Role.MANAGER)
                .enabled(true)
                .build();
        userRepository.save(managerUser);

        User empUser = User.builder()
                .username("employee_p5")
                .email("emp5@example.com")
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
                .firstName("John")
                .lastName("Smith")
                .position("R&D Manager")
                .department(savedDept)
                .hireDate(LocalDate.now().minusYears(2))
                .salary(new BigDecimal("150000.00"))
                .status(EmployeeStatus.ACTIVE)
                .user(managerUser)
                .build();
        Employee savedManager = employeeRepository.save(managerEmployee);

        // Link manager as department manager
        savedDept.setManager(savedManager);
        departmentRepository.save(savedDept);

        // 4. Create Employee Profile
        Employee regularEmployee = Employee.builder()
                .firstName("Bob")
                .lastName("Builder")
                .position("Engineer")
                .department(savedDept)
                .hireDate(LocalDate.now().minusMonths(6))
                .salary(new BigDecimal("90000.00"))
                .status(EmployeeStatus.ACTIVE)
                .user(empUser)
                .build();
        Employee savedEmployee = employeeRepository.save(regularEmployee);
        this.employeeId = savedEmployee.getId();

        // Get tokens
        managerToken = "Bearer " + acquireToken("manager_p5", "manager123");
        employeeToken = "Bearer " + acquireToken("employee_p5", "emp123");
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
    public void testTaskLifecycle() throws Exception {
        // 1. Create a task for R&D dept as Manager
        DepartmentTaskRequest request = new DepartmentTaskRequest();
        request.setTitle("Build Prototype");
        request.setDescription("Build the initial prototype");
        request.setDepartmentId(deptId);
        request.setAssignedToId(employeeId);
        request.setDueDate(LocalDate.now().plusDays(7));

        SecurityContextHolder.clearContext();
        MvcResult res = mockMvc.perform(post("/api/tasks")
                        .header("Authorization", managerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Build Prototype"))
                .andExpect(jsonPath("$.completed").value(false))
                .andExpect(jsonPath("$.assignedToName").value("Bob Builder"))
                .andReturn();

        Long taskId = objectMapper.readTree(res.getResponse().getContentAsString()).get("id").asLong();

        // 2. Fetch tasks as Employee
        SecurityContextHolder.clearContext();
        mockMvc.perform(get("/api/tasks/department/" + deptId)
                        .header("Authorization", employeeToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].title").value("Build Prototype"));

        // 3. Complete task as Employee
        SecurityContextHolder.clearContext();
        mockMvc.perform(put("/api/tasks/" + taskId + "/complete")
                        .header("Authorization", employeeToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.completed").value(true));
    }

    @Test
    public void testTaskAuthorityViolation() throws Exception {
        // Employee attempting to create a task should fail
        DepartmentTaskRequest request = new DepartmentTaskRequest();
        request.setTitle("Unauthorized Task");
        request.setDepartmentId(deptId);

        SecurityContextHolder.clearContext();
        mockMvc.perform(post("/api/tasks")
                        .header("Authorization", employeeToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isForbidden()); // Or 500/SecurityException depending on global exception handler
    }
}
