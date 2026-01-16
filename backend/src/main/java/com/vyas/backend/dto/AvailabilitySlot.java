package com.vyas.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class AvailabilitySlot {
    private String time;
    private String status; // "available", "occupied", "pending", "blocked"

    @JsonProperty("isWorkingHours")
    private boolean isWorkingHours;

    private List<PendingRequest> pendingRequests; // List of pending booking requests
    private BookedBy bookedBy; // Info about who booked this slot (if approved)

    private String reason; // Optional reason (e.g., for maintenance)

    // Constructor without bookedBy for backwards compatibility
    public AvailabilitySlot(String time, String status, boolean isWorkingHours, List<PendingRequest> pendingRequests,
            String reason) {
        this.time = time;
        this.status = status;
        this.isWorkingHours = isWorkingHours;
        this.pendingRequests = pendingRequests;
        this.bookedBy = null;
        this.reason = reason;
    }

    // Full constructor
    public AvailabilitySlot(String time, String status, boolean isWorkingHours, List<PendingRequest> pendingRequests,
            BookedBy bookedBy) {
        this(time, status, isWorkingHours, pendingRequests, bookedBy, null);
    }

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    public static class PendingRequest {
        private String facultyName;
        private String facultyEmail;
        private String purpose;
        private String clubName;
    }

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    public static class BookedBy {
        private String facultyName;
        private String facultyEmail;
        private String purpose;
        private String clubName;
    }
}
