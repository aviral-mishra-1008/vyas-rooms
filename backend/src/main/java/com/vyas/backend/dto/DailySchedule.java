package com.vyas.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class DailySchedule {
    private LocalDate date;
    private String dayName;
    
    @JsonProperty("isHoliday")
    private boolean isHoliday;
    
    @JsonProperty("isWeekend")
    private boolean isWeekend;
    
    private List<AvailabilitySlot> slots;
}
