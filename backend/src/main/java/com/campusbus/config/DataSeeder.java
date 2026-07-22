package com.campusbus.config;

import com.campusbus.entity.User;
import com.campusbus.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataSeeder implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        seedUser("student@test.com", "Student User", com.campusbus.entity.Role.STUDENT);
        seedUser("driver@test.com", "Driver User", com.campusbus.entity.Role.DRIVER);
        seedUser("admin@test.com", "Admin User", com.campusbus.entity.Role.ADMIN);
    }

    private void seedUser(String email, String name, com.campusbus.entity.Role role) {
        if (userRepository.findByEmail(email).isEmpty()) {
            User user = new User();
            user.setEmail(email);
            user.setName(name);
            user.setPasswordHash(passwordEncoder.encode("password")); // Default password for testing
            user.setRole(role);
            user.setPhone("1234567890");
            userRepository.save(user);
            System.out.println("Seeded user: " + email + " with role: " + role);
        }
    }
}
