package com.example.hrms.config;

import com.example.hrms.entity.Department;
import com.example.hrms.entity.User;
import com.example.hrms.entity.enums.Role;
import com.example.hrms.repository.DepartmentRepository;
import com.example.hrms.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        if (userRepository.count() == 0) {
            log.info("No users found in database. Initializing default ADMIN user...");
            User admin = User.builder()
                    .username("admin")
                    .email("admin@example.com")
                    .password(passwordEncoder.encode("admin123"))
                    .role(Role.ADMIN)
                    .enabled(true)
                    .build();
            userRepository.save(admin);
            log.info("Default ADMIN user created successfully. Username: admin, Password: admin123");
        }

        if (departmentRepository.count() == 0) {
            log.info("No departments found in database. Initializing default departments...");
            departmentRepository.save(Department.builder().name("IT Department").build());
            departmentRepository.save(Department.builder().name("HR Department").build());
            departmentRepository.save(Department.builder().name("Finance Department").build());
            log.info("Default departments created successfully.");
        }
    }
}
