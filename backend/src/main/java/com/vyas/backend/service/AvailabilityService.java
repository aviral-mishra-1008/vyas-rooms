package com.vyas.backend.service;

import com.vyas.backend.dto.AvailabilitySlot;
import com.vyas.backend.dto.DailySchedule;
import com.vyas.backend.entity.BookingSlot;
import com.vyas.backend.entity.BookingStatus;
import com.vyas.backend.repository.BookingSlotRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AvailabilityService {

    @Autowired
    private HolidayService holidayService;

    @Autowired
    private com.vyas.backend.repository.RoomMaintenanceRepository roomMaintenanceRepository;

    @Autowired
    private BookingSlotRepository bookingSlotRepository;

    private static final String[] TIME_SLOTS = {
            "8:00 AM", "9:00 AM", "10:00 AM", "11:00 AM",
            "12:00 PM", "1:00 PM", "2:00 PM", "3:00 PM",
            "4:00 PM", "5:00 PM", "6:00 PM", "7:00 PM"
    };

    public List<DailySchedule> getWeeklySchedule(LocalDate startDate, String roomId) {
        List<DailySchedule> weeklySchedule = new ArrayList<>();

        for (int i = 0; i < 7; i++) {
            LocalDate currentDate = startDate.plusDays(i);
            weeklySchedule.add(getDailySchedule(currentDate, roomId));
        }

        return weeklySchedule;
    }

    public DailySchedule getDailySchedule(LocalDate date, String roomId) {
        boolean isHoliday = holidayService.isHoliday(date);
        boolean isWeekend = holidayService.isWeekend(date);
        boolean isWorkingDay = !isHoliday && !isWeekend;

        // Check for Maintenance
        List<com.vyas.backend.entity.RoomMaintenance> maintenanceRecords = roomMaintenanceRepository
                .findActiveMaintenance(roomId, date);
        boolean isUnderMaintenance = !maintenanceRecords.isEmpty();
        String maintenanceReason = isUnderMaintenance ? maintenanceRecords.get(0).getReason() : null;

        // Get booking slots for this room and date
        List<BookingSlot> bookingSlots = bookingSlotRepository.findByRoomIdAndDate(roomId, date);

        List<AvailabilitySlot> slots = new ArrayList<>();

        for (int i = 0; i < TIME_SLOTS.length; i++) {
            String time = TIME_SLOTS[i];
            int hour = i + 8; // 0 -> 8, 11 -> 19 (7 PM)

            String status = "available";
            boolean isWorkingHours = false;
            List<AvailabilitySlot.PendingRequest> pendingRequests = new ArrayList<>();
            AvailabilitySlot.BookedBy bookedBy = null;
            String slotReason = null;

            if (isUnderMaintenance) {
                status = "maintenance";
                slotReason = maintenanceReason;
            } else if (isWorkingDay) {
                if (hour < 18) { // 8 AM to 5 PM slots (ending at 6 PM)
                    status = "occupied";
                    isWorkingHours = true;
                }
            }

            // Check for booking slots at this time (only if not maintenance/occupied)
            if (!status.equals("maintenance") && !status.equals("occupied")) {
                List<BookingSlot> timeSlots = bookingSlots.stream()
                        .filter(slot -> slot.getTimeSlot().equals(time))
                        .collect(Collectors.toList());

                if (!timeSlots.isEmpty()) {
                    // Check if any are approved (blocked)
                    BookingSlot approvedSlot = timeSlots.stream()
                            .filter(slot -> slot.getStatus() == BookingStatus.APPROVED)
                            .findFirst()
                            .orElse(null);

                    boolean hasPending = timeSlots.stream()
                            .anyMatch(slot -> slot.getStatus() == BookingStatus.PENDING);

                    if (approvedSlot != null) {
                        status = "blocked";
                        bookedBy = new AvailabilitySlot.BookedBy(
                                approvedSlot.getBookingRequest().getFacultyName(),
                                approvedSlot.getBookingRequest().getFacultyEmail(),
                                approvedSlot.getBookingRequest().getPurpose(),
                                approvedSlot.getBookingRequest().getClubName());
                    } else if (hasPending) {
                        status = "pending";
                        // Add pending request details
                        pendingRequests = timeSlots.stream()
                                .filter(slot -> slot.getStatus() == BookingStatus.PENDING)
                                .map(slot -> new AvailabilitySlot.PendingRequest(
                                        slot.getBookingRequest().getFacultyName(),
                                        slot.getBookingRequest().getFacultyEmail(),
                                        slot.getBookingRequest().getPurpose(),
                                        slot.getBookingRequest().getClubName()))
                                .collect(Collectors.toList());
                    }
                }
            }

            AvailabilitySlot slot = new AvailabilitySlot(time, status, isWorkingHours, pendingRequests, bookedBy,
                    slotReason);
            slots.add(slot);
        }

        return new DailySchedule(
                date,
                date.getDayOfWeek().name(),
                isHoliday,
                isWeekend,
                slots);
    }
}
