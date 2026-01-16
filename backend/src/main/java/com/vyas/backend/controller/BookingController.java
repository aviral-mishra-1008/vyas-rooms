package com.vyas.backend.controller;

import com.vyas.backend.dto.CreateBookingRequest;
import com.vyas.backend.entity.BookingRequest;
import com.vyas.backend.entity.BookingStatus;
import com.vyas.backend.entity.User;
import com.vyas.backend.repository.BookingRequestRepository;
import com.vyas.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/bookings")
@CrossOrigin(origins = { "http://localhost:5173", "http://localhost:3000" })
public class BookingController {

    @Autowired
    private BookingRequestRepository bookingRequestRepository;

    @Autowired
    private UserRepository userRepository;

    @PostMapping
    public ResponseEntity<?> createBooking(@RequestBody CreateBookingRequest request, Authentication authentication) {
        try {
            String email = authentication.getName();
            User user = userRepository.findByEmail(email)
                    .orElseThrow(() -> new RuntimeException("User not found"));

            BookingRequest bookingRequest = new BookingRequest();
            bookingRequest.setFacultyEmail(user.getEmail());
            bookingRequest.setFacultyName(user.getName());
            bookingRequest.setClubName(request.getClubName());
            bookingRequest.setPurpose(request.getPurpose());
            bookingRequest.setStatus(BookingStatus.PENDING);

            List<com.vyas.backend.entity.BookingSlot> slots = new ArrayList<>();

            for (CreateBookingRequest.BookingSlot slotReq : request.getSlots()) {
                com.vyas.backend.entity.BookingSlot slot = new com.vyas.backend.entity.BookingSlot();
                slot.setRoomId(slotReq.getRoomId());
                slot.setRoomName(slotReq.getRoomName());
                slot.setDate(LocalDate.parse(slotReq.getDate()));
                slot.setTimeSlot(slotReq.getTime());
                slot.setStatus(BookingStatus.PENDING);
                slot.setBookingRequest(bookingRequest);

                slots.add(slot);
            }

            bookingRequest.setSlots(slots);
            bookingRequestRepository.save(bookingRequest);

            Map<String, Object> response = new HashMap<>();
            response.put("message", "Booking request submitted successfully");
            response.put("requestId", bookingRequest.getId());
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @GetMapping("/my-requests")
    public ResponseEntity<?> getMyRequests(Authentication authentication) {
        try {
            String email = authentication.getName();
            List<BookingRequest> requests = bookingRequestRepository.findByFacultyEmail(email);
            return ResponseEntity.ok(requests);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PutMapping("/{id}/withdraw")
    public ResponseEntity<?> withdrawBooking(@PathVariable Long id, Authentication authentication) {
        try {
            String email = authentication.getName();
            BookingRequest booking = bookingRequestRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Booking not found"));

            if (!booking.getFacultyEmail().equals(email)) {
                return ResponseEntity.status(403).body("Unauthorized");
            }

            if (booking.getStatus() != BookingStatus.PENDING) {
                return ResponseEntity.badRequest().body("Only pending requests can be withdrawn");
            }

            booking.setStatus(BookingStatus.CANCELLED);

            // Cancel all slots
            if (booking.getSlots() != null) {
                for (com.vyas.backend.entity.BookingSlot slot : booking.getSlots()) {
                    slot.setStatus(BookingStatus.CANCELLED);
                }
            }

            bookingRequestRepository.save(booking);

            Map<String, String> response = new HashMap<>();
            response.put("message", "Booking withdrawn successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateBooking(@PathVariable Long id, @RequestBody CreateBookingRequest request,
            Authentication authentication) {
        try {
            String email = authentication.getName();
            BookingRequest booking = bookingRequestRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Booking not found"));

            if (!booking.getFacultyEmail().equals(email)) {
                return ResponseEntity.status(403).body("Unauthorized");
            }

            if (booking.getStatus() != BookingStatus.PENDING) {
                return ResponseEntity.badRequest().body("Only pending requests can be modified");
            }

            // Update basic info
            booking.setClubName(request.getClubName());
            booking.setPurpose(request.getPurpose());

            // Clear existing slots
            booking.getSlots().clear();

            // Add new slots
            List<com.vyas.backend.entity.BookingSlot> slots = new ArrayList<>();
            for (CreateBookingRequest.BookingSlot slotReq : request.getSlots()) {
                com.vyas.backend.entity.BookingSlot slot = new com.vyas.backend.entity.BookingSlot();
                slot.setRoomId(slotReq.getRoomId());
                slot.setRoomName(slotReq.getRoomName());
                slot.setDate(LocalDate.parse(slotReq.getDate()));
                slot.setTimeSlot(slotReq.getTime());
                slot.setStatus(BookingStatus.PENDING);
                slot.setBookingRequest(booking);
                slots.add(slot);
            }

            booking.getSlots().addAll(slots);
            bookingRequestRepository.save(booking);

            Map<String, Object> response = new HashMap<>();
            response.put("message", "Booking updated successfully");
            response.put("requestId", booking.getId());
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
}
