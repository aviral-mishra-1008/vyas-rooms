package com.vyas.backend.controller;

import com.vyas.backend.dto.CreateUserRequest;
import com.vyas.backend.entity.User;
import com.vyas.backend.entity.BookingRequest;
import com.vyas.backend.entity.BookingStatus;
import com.vyas.backend.repository.BookingRequestRepository;
import com.vyas.backend.service.AuthService;
import com.vyas.backend.service.HolidayService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = { "http://localhost:5173", "http://localhost:3000" })
public class AdminController {

    @Autowired
    private AuthService authService;

    @Autowired
    private HolidayService holidayService;

    @Autowired
    private BookingRequestRepository bookingRequestRepository;

    @PostMapping("/holidays")
    public ResponseEntity<?> uploadHolidays(@RequestParam("file") MultipartFile file) {
        try {
            holidayService.uploadHolidays(file);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Holidays uploaded successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @Autowired
    private com.vyas.backend.repository.RoomMaintenanceRepository roomMaintenanceRepository;

    @PostMapping("/maintenance")
    public ResponseEntity<?> setRoomMaintenance(@RequestBody com.vyas.backend.entity.RoomMaintenance maintenance) {
        try {
            // Validate dates
            if (maintenance.getEndDate().isBefore(maintenance.getStartDate())) {
                throw new RuntimeException("End date cannot be before start date");
            }
            roomMaintenanceRepository.save(maintenance);

            Map<String, String> response = new HashMap<>();
            response.put("message", "Room marked as unavailable");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @GetMapping("/maintenance/active")
    public ResponseEntity<?> getActiveMaintenance() {
        return ResponseEntity.ok(roomMaintenanceRepository.findAll());
    }

    @DeleteMapping("/maintenance/{id}")
    public ResponseEntity<?> deleteMaintenance(@PathVariable Long id) {
        try {
            roomMaintenanceRepository.deleteById(id);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Maintenance record deleted");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PostMapping("/users")
    public ResponseEntity<?> createUser(@RequestBody CreateUserRequest request) {
        try {
            User user = authService.createUser(request);
            Map<String, Object> response = new HashMap<>();
            response.put("message", "User created successfully");
            response.put("user", user);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @GetMapping("/users")
    public ResponseEntity<?> getAllUsers() {
        try {
            return ResponseEntity.ok(authService.getAllUsers());
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Error fetching users: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        try {
            authService.deleteUser(id);
            Map<String, String> response = new HashMap<>();
            response.put("message", "User deleted successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // Booking Management Endpoints
    @GetMapping("/bookings/pending")
    public ResponseEntity<?> getPendingBookings() {
        try {
            List<BookingRequest> pending = bookingRequestRepository.findByStatus(BookingStatus.PENDING);
            return ResponseEntity.ok(pending);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Error fetching pending bookings: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @GetMapping("/bookings")
    public ResponseEntity<?> getAllBookings() {
        try {
            List<BookingRequest> all = bookingRequestRepository.findAll();
            return ResponseEntity.ok(all);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Error fetching bookings: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PutMapping("/bookings/{id}/approve")
    public ResponseEntity<?> approveBooking(@PathVariable Long id,
            @RequestBody(required = false) Map<String, String> body) {
        try {
            BookingRequest booking = bookingRequestRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Booking not found"));

            booking.setStatus(BookingStatus.APPROVED);
            if (body != null && body.containsKey("adminNotes")) {
                booking.setAdminNotes(body.get("adminNotes"));
            }

            // Cascade status to all slots
            if (booking.getSlots() != null) {
                for (com.vyas.backend.entity.BookingSlot slot : booking.getSlots()) {
                    slot.setStatus(BookingStatus.APPROVED);
                }
            }

            bookingRequestRepository.save(booking);

            Map<String, Object> response = new HashMap<>();
            response.put("message", "Booking approved successfully");
            response.put("booking", booking);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PutMapping("/bookings/{id}/reject")
    public ResponseEntity<?> rejectBooking(@PathVariable Long id,
            @RequestBody(required = false) Map<String, String> body) {
        try {
            BookingRequest booking = bookingRequestRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Booking not found"));

            booking.setStatus(BookingStatus.REJECTED);
            if (body != null && body.containsKey("adminNotes")) {
                booking.setAdminNotes(body.get("adminNotes"));
            }

            // Cascade status to all slots
            if (booking.getSlots() != null) {
                for (com.vyas.backend.entity.BookingSlot slot : booking.getSlots()) {
                    slot.setStatus(BookingStatus.REJECTED);
                }
            }

            bookingRequestRepository.save(booking);

            Map<String, Object> response = new HashMap<>();
            response.put("message", "Booking rejected successfully");
            response.put("booking", booking);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @Autowired
    private com.vyas.backend.repository.BookingSlotRepository bookingSlotRepository;

    @PutMapping("/bookings/slots/{slotId}")
    public ResponseEntity<?> updateBookingSlot(@PathVariable Long slotId, @RequestBody Map<String, Object> body) {
        try {
            com.vyas.backend.entity.BookingSlot slot = bookingSlotRepository.findById(slotId)
                    .orElseThrow(() -> new RuntimeException("Booking slot not found"));

            // Update fields if provided
            if (body.containsKey("roomId")) {
                slot.setRoomId((String) body.get("roomId"));
            }
            if (body.containsKey("roomName")) {
                slot.setRoomName((String) body.get("roomName"));
            }
            if (body.containsKey("bookingDate")) {
                slot.setDate(LocalDate.parse((String) body.get("bookingDate")));
            }
            if (body.containsKey("timeSlot")) {
                slot.setTimeSlot((String) body.get("timeSlot"));
            }
            if (body.containsKey("status")) {
                slot.setStatus(BookingStatus.valueOf((String) body.get("status")));
            }

            bookingSlotRepository.save(slot);

            Map<String, Object> response = new HashMap<>();
            response.put("message", "Booking slot updated successfully");
            response.put("slot", slot);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
}
