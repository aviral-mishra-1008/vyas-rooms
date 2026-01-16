package com.vyas.backend.repository;

import com.vyas.backend.entity.Room;
import com.vyas.backend.entity.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface RoomRepository extends JpaRepository<Room, String> {

    @Query("SELECT r FROM Room r WHERE r.id NOT IN (" +
            "SELECT s.roomId FROM BookingSlot s " +
            "WHERE s.date = :date AND s.status = :status " +
            "GROUP BY s.roomId HAVING COUNT(s) >= 8)")
    List<Room> findAvailableRooms(@Param("date") LocalDate date, @Param("status") BookingStatus status);

}
