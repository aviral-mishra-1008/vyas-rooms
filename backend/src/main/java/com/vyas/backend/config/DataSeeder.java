package com.vyas.backend.config;

import com.vyas.backend.entity.User;
import com.vyas.backend.entity.UserRole;
import com.vyas.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Component
public class DataSeeder implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private com.vyas.backend.repository.RoomRepository roomRepository;

    @Override
    public void run(String... args) throws Exception {
        // Check if admin exists
        if (userRepository.findByEmail("admin@mnnit.ac.in").isEmpty()) {
            User admin = new User();
            admin.setName("Admin User");
            admin.setEmail("admin@mnnit.ac.in");
            admin.setPassword(passwordEncoder.encode("admin")); // Default
                                                                // password
            admin.setRole(UserRole.ADMIN);
            admin.setDepartment("Administrative");
            admin.setCreatedAt(LocalDateTime.now());
            admin.setUpdatedAt(LocalDateTime.now());

            userRepository.save(admin);
            System.out.println("Seeded Default Admin User: admin@mnnit.ac.in / admin");
        }

        // Seed a faculty user for testing if none exist
        if (userRepository.findByEmail("faculty@mnnit.ac.in").isEmpty()) {
            User faculty = new User();
            faculty.setName("Dr. Faculty");
            faculty.setEmail("faculty@mnnit.ac.in");
            faculty.setPassword(passwordEncoder.encode("password"));
            faculty.setRole(UserRole.FACULTY);
            faculty.setDepartment("CSE");
            faculty.setCreatedAt(LocalDateTime.now());
            faculty.setUpdatedAt(LocalDateTime.now());

            userRepository.save(faculty);
            System.out.println("Seeded Default Faculty User: faculty@mnnit.ac.in / password");
        }

        // Seed Rooms
        long roomCount = roomRepository.count();
        if (roomCount == 0) {
            seedRooms();
        } else {
            System.out.println("----- EXISTING ROOMS IN DATABASE (" + roomCount + ") -----");
            roomRepository.findAll()
                    .forEach(room -> System.out.println("Room ID: " + room.getId() + ", Name: " + room.getName()));
            System.out.println("-------------------------------------------------------");
        }
    }

    private void seedRooms() {
        java.util.List<com.vyas.backend.entity.Room> rooms = java.util.List.of(
                new com.vyas.backend.entity.Room("gs3", "GS-3", "GS", 100, "available"),
                new com.vyas.backend.entity.Room("gs4", "GS-4", "GS", 120, "available"),
                new com.vyas.backend.entity.Room("gs5", "GS-5", "GS", 100, "available"),
                new com.vyas.backend.entity.Room("gs6", "GS-6", "GS", 100, "available"),
                new com.vyas.backend.entity.Room("gs7", "GS-7", "GS", 100, "available"),
                new com.vyas.backend.entity.Room("gs8", "GS-8", "GS", 100, "available"),
                new com.vyas.backend.entity.Room("nhlc1", "NHLC-1", "NHLC", 200, "available"),
                new com.vyas.backend.entity.Room("nhlc2", "NHLC-2", "NHLC", 200, "available"));
        roomRepository.saveAll(rooms);
        System.out.println("Seeded " + rooms.size() + " default rooms.");
    }
}
