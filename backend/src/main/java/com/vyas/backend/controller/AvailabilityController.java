package com.vyas.backend.controller;

import com.vyas.backend.dto.DailySchedule;
import com.vyas.backend.service.AvailabilityService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/availability")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"})
public class AvailabilityController {

    @Autowired
    private AvailabilityService availabilityService;

    @GetMapping
    public ResponseEntity<?> getSchedule(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) String roomId) {
        
        System.out.println("Availability requested for room: " + roomId + ", date: " + startDate);
        try {
            if (startDate == null) {
                startDate = LocalDate.now();
            }
            if (roomId == null || roomId.isEmpty()) {
                return ResponseEntity.badRequest().body("Room ID is required");
            }
            List<DailySchedule> schedule = availabilityService.getWeeklySchedule(startDate, roomId);
            System.out.println("Returning schedule items: " + schedule.size());
            return ResponseEntity.ok(schedule);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body("Error: " + e.getMessage());
        }
    }
}
