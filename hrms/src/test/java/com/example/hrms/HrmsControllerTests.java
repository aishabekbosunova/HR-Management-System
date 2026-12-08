package com.example.hrms;

import com.example.hrms.dto.auth.LoginRequest;
import com.example.hrms.dto.department.DepartmentRequest;
import com.example.hrms.dto.employee.EmployeeRequest;
import com.example.hrms.entity.enums.Role;
import com.example.hrms.entity.enums.EmployeeStatus;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;
import org.junit.jupiter.api.BeforeEach;

import java.math.BigDecimal;
import java.time.LocalDate;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import org.springframework.security.core.context.SecurityContextHolder;

@SpringBootTest
@org.springframework.test.context.ActiveProfiles("test")
@org.springframework.transaction.annotation.Transactional
public class HrmsControllerTests {

    private MockMvc mockMvc;

    @Autowired
    private WebApplicationContext webApplicationContext;

    private final ObjectMapper objectMapper = new ObjectMapper()
            .registerModule(new com.fasterxml.jackson.datatype.jsr310.JavaTimeModule());

    @BeforeEach
    public void setup() {
        this.mockMvc = MockMvcBuilders.webAppContextSetup(this.webApplicationContext)
                .apply(org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity())
                .build();
    }

    @Test
    public void testAuthenticationAndCrudFlow() throws Exception {
        // 1. Perform login
        SecurityContextHolder.clearContext();
        LoginRequest loginRequest = new LoginRequest();
        loginRequest.setUsername("admin");
        loginRequest.setPassword("admin123");

        MvcResult authResult = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.role").value("ADMIN"))
                .andReturn();

        String responseBody = authResult.getResponse().getContentAsString();
        String token = objectMapper.readTree(responseBody).get("token").asText();
        String authHeader = "Bearer " + token;

        // 2. Create a department
        SecurityContextHolder.clearContext();
        DepartmentRequest deptRequest = new DepartmentRequest();
        deptRequest.setName("Software Engineering");

        MvcResult deptResult = mockMvc.perform(post("/api/departments")
                        .header("Authorization", authHeader)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(deptRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Software Engineering"))
                .andReturn();

        String deptResponse = deptResult.getResponse().getContentAsString();
        Long deptId = objectMapper.readTree(deptResponse).get("id").asLong();

        // 3. Register a new user (with role Employee) using ADMIN auth
        SecurityContextHolder.clearContext();
        com.example.hrms.dto.auth.RegisterRequest registerRequest = new com.example.hrms.dto.auth.RegisterRequest();
        registerRequest.setUsername("john_doe");
        registerRequest.setEmail("john.doe@example.com");
        registerRequest.setPassword("securepass");
        registerRequest.setRole(Role.EMPLOYEE);

        mockMvc.perform(post("/api/auth/register")
                        .header("Authorization", authHeader)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(registerRequest)))
                .andExpect(status().isOk());

        // 4. Create an employee and link it to the newly created user (for testing /me profile)
        SecurityContextHolder.clearContext();
        LoginRequest userLogin = new LoginRequest();
        userLogin.setUsername("john_doe");
        userLogin.setPassword("securepass");

        MvcResult userAuthResult = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(userLogin)))
                .andExpect(status().isOk())
                .andReturn();

        String userAuthBody = userAuthResult.getResponse().getContentAsString();
        Long johnUserId = objectMapper.readTree(userAuthBody).get("id").asLong();
        String johnToken = objectMapper.readTree(userAuthBody).get("token").asText();
        String johnAuthHeader = "Bearer " + johnToken;

        EmployeeRequest empRequest = new EmployeeRequest();
        empRequest.setFirstName("John");
        empRequest.setLastName("Doe");
        empRequest.setPosition("Senior Developer");
        empRequest.setDepartmentId(deptId);
        empRequest.setHireDate(LocalDate.now());
        empRequest.setSalary(new BigDecimal("120000.00"));
        empRequest.setPhone("+1234567890");
        empRequest.setEmergencyContactName("Jane Doe");
        empRequest.setEmergencyContactPhone("+0987654321");
        empRequest.setUserId(johnUserId);
        empRequest.setStatus(EmployeeStatus.ACTIVE);

        SecurityContextHolder.clearContext();
        mockMvc.perform(post("/api/employees")
                        .header("Authorization", authHeader)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(empRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.firstName").value("John"))
                .andExpect(jsonPath("$.lastName").value("Doe"))
                .andExpect(jsonPath("$.departmentName").value("Software Engineering"));

        // 5. Test getting profile via /api/employees/me with John's token
        SecurityContextHolder.clearContext();
        mockMvc.perform(get("/api/employees/me")
                        .header("Authorization", johnAuthHeader))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.firstName").value("John"))
                .andExpect(jsonPath("$.position").value("Senior Developer"));
    }
}
