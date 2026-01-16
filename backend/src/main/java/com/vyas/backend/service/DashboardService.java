package com.vyas.backend.service;

import com.vyas.backend.dto.DashboardStats;
import com.vyas.backend.entity.BookingStatus;
import com.vyas.backend.entity.Room;
import com.vyas.backend.repository.BookingRequestRepository;
import com.vyas.backend.repository.RoomRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    @Autowired
    private RoomRepository roomRepository;

    @Autowired
    private BookingRequestRepository bookingRequestRepository;

    public DashboardStats getDashboardStats() {
        long totalRooms = roomRepository.count();
        long pendingRequests = bookingRequestRepository.countByStatus(BookingStatus.PENDING);

        LocalDate today = LocalDate.now();
        List<Room> availableRooms = roomRepository.findAvailableRooms(today, BookingStatus.APPROVED);
        int availableCount = availableRooms.size();
        List<String> availableRoomNames = availableRooms.stream()
                .map(Room::getName)
                .collect(Collectors.toList());

        DashboardStats stats = new DashboardStats(totalRooms, availableCount, pendingRequests, availableRoomNames);
        System.out.println("Returning Dashboard Stats: " + stats);
        return stats;
    }
}