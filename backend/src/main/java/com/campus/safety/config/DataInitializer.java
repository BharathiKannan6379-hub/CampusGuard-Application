package com.campus.safety.config;

import com.campus.safety.entity.Department;
import com.campus.safety.entity.Role;
import com.campus.safety.entity.User;
import com.campus.safety.repository.DepartmentRepository;
import com.campus.safety.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    private final DepartmentRepository departmentRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(
            DepartmentRepository departmentRepository,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {
        this.departmentRepository = departmentRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        Department securityDept = ensureDepartment(
                "Campus Security",
                "Handles physical security, access control, patrol, and emergency response.");
        ensureDepartment("Anti-Ragging Committee", "Investigates and prevents ragging and hazing incidents on campus.");
        ensureDepartment("Student Welfare & Counseling", "Supports students facing harassment, bullying, or mental health concerns.");
        ensureDepartment("Disciplinary Committee", "Handles substance/alcohol policy violations and code-of-conduct cases.");
        ensureDepartment("Infrastructure & Maintenance", "Resolves lighting, CCTV, hostel, lab, and campus facility hazards.");

        ensureUser("System Administrator", "admin@campusguard.edu", "Admin@123", Role.ADMIN, null, null);
        ensureUser("Campus Security Officer", "staff@campusguard.edu", "Staff@123", Role.STAFF, null, securityDept);
        ensureUser("Demo Student", "student@campusguard.edu", "Student@123", Role.STUDENT, "B.Tech Computer Science", null);
    }

    private Department ensureDepartment(String name, String description) {
        return departmentRepository.findByNameIgnoreCase(name)
                .orElseGet(() -> {
                    Department d = new Department();
                    d.setName(name);
                    d.setDescription(description);
                    return departmentRepository.save(d);
                });
    }

    private void ensureUser(String fullName, String email, String rawPassword, Role role, String course, Department dept) {
        if (!userRepository.existsByEmailIgnoreCase(email)) {
            User u = new User();
            u.setFullName(fullName);
            u.setEmail(email);
            u.setPasswordHash(passwordEncoder.encode(rawPassword));
            u.setRole(role);
            u.setCourse(course);
            u.setDepartment(dept);
            u.setEnabled(true);
            userRepository.save(u);
        }
    }
}
