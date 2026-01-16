package com.vyas.backend.controller;

import com.vyas.backend.entity.Room;
import com.vyas.backend.repository.RoomRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/rooms")
@CrossOrigin(origins = { "http://localhost:5173", "http://localhost:3000" })
public class RoomController {

    @Autowired
    private RoomRepository roomRepository;

    @Autowired
    private com.vyas.backend.repository.UserRepository userRepository;

    @Autowired
    private org.springframework.security.crypto.password.PasswordEncoder passwordEncoder;

    @Autowired
    private com.vyas.backend.repository.BookingRequestRepository bookingRequestRepository;

    @GetMapping
    public ResponseEntity<List<Room>> getAllRooms() {
        return ResponseEntity.ok(roomRepository.findAll());
    }

    @PostMapping
    @org.springframework.security.access.prepost.PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> createRoom(@RequestBody Room room, @RequestHeader("X-Admin-Password") String password) {
        // Verify Admin Password
        String email = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication()
                .getName();
        com.vyas.backend.entity.User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!passwordEncoder.matches(password, user.getPassword())) {
            return ResponseEntity.status(401).body("Invalid password");
        }

        if (roomRepository.existsById(room.getId())) {
            return ResponseEntity.badRequest().body("Room with ID " + room.getId() + " already exists.");
        }
        return ResponseEntity.ok(roomRepository.save(room));
    }

    @DeleteMapping("/{id}")
    @org.springframework.security.access.prepost.PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteRoom(@PathVariable String id, @RequestHeader("X-Admin-Password") String password) {
        // Verify Admin Password
        String email = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication()
                .getName();
        com.vyas.backend.entity.User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!passwordEncoder.matches(password, user.getPassword())) {
            return ResponseEntity.status(401).body("Invalid password");
        }

        // Check if room exists
        if (!roomRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        // Delete associated bookings first (optional, asking user might be better but
        // for now hard delete)
        // Ideally we should warn or cascade. Let's assume cascade or manual constraint
        // handling.
        // For now, let's just delete the room.
        roomRepository.deleteById(id);

        return ResponseEntity.ok().build();
    }
}
