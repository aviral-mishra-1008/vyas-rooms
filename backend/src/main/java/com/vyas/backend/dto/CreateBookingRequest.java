package com.vyas.backend.dto;

import lombok.Data;
import java.util.List;

@Data
public class CreateBookingRequest {
    private String purpose;
    private String clubName;
    private List<BookingSlot> slots;
    
    @Data
    public static class BookingSlot {
        private String roomId;
        private String roomName;
        private String date;
        private String time;
        private String timeDisplay;
    }
}
