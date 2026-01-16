package com.vyas.backend.service;

import com.vyas.backend.dto.CreateUserRequest;
import com.vyas.backend.dto.LoginRequest;
import com.vyas.backend.dto.LoginResponse;
import com.vyas.backend.entity.User;
import com.vyas.backend.entity.UserRole;
import com.vyas.backend.repository.UserRepository;
import com.vyas.backend.config.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import jakarta.annotation.PostConstruct;
import java.util.List;
import java.util.Optional;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;

    // Initialize admin user on startup
    @PostConstruct
    public void initAdmin() {
        if (!userRepository.existsByEmail("aviral.20225017@mnnit.ac.in")) {
            User admin = new User();
            admin.setName("Aviral");
            admin.setEmail("aviral.20225017@mnnit.ac.in");
            admin.setPassword(passwordEncoder.encode("admin123")); // Change this password!
            admin.setDepartment("Computer Science");
            admin.setRole(UserRole.ADMIN);
            admin.setActive(true);
            userRepository.save(admin);
            System.out.println("✅ Admin user created: aviral.20225017@mnnit.ac.in");
        }
    }

    public LoginResponse login(LoginRequest request) {
        // Validate email format
        if (!request.getEmail().endsWith("@mnnit.ac.in")) {
            throw new RuntimeException("Invalid institute ID. Must end with @mnnit.ac.in");
        }

        Optional<User> userOpt = userRepository.findByEmail(request.getEmail());
        if (userOpt.isEmpty()) {
            throw new RuntimeException("User not found");
        }

        User user = userOpt.get();
        if (!user.getActive()) {
            throw new RuntimeException("User account is deactivated");
        }

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid password");
        }

        String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name());
        return new LoginResponse(token, user.getEmail(), user.getName(), user.getRole().name());
    }

    public User createUser(CreateUserRequest request) {
        // Validate email format
        if (!request.getEmail().endsWith("@mnnit.ac.in")) {
            throw new RuntimeException("Invalid institute ID. Must end with @mnnit.ac.in");
        }

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("User with this email already exists");
        }

        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setDepartment(request.getDepartment());
        user.setRole(UserRole.FACULTY); // Only FACULTY can be created by admin
        user.setActive(true);

        return userRepository.save(user);
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public void deleteUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        if (user.getRole() == UserRole.ADMIN) {
            throw new RuntimeException("Cannot delete admin user");
        }
        
        userRepository.deleteById(userId);
    }

    public User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }
}
