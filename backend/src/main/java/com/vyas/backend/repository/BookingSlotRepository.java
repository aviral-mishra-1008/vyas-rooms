package com.vyas.backend.repository;

import com.vyas.backend.entity.BookingSlot;
import com.vyas.backend.entity.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface BookingSlotRepository extends JpaRepository<BookingSlot, Long> {

    List<BookingSlot> findByRoomIdAndDateAndStatus(String roomId, LocalDate date, BookingStatus status);

    List<BookingSlot> findByRoomIdAndDate(String roomId, LocalDate date);
}
