package com.vyas.backend.dto;

import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class DashboardStats {
    private long totalRooms;
    private long availableToday;
    private long pendingRequests;
    private List<String> availableRoomNames;
}
