package com.vyas.backend.repository;

import com.vyas.backend.entity.BookingRequest;
import com.vyas.backend.entity.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface BookingRequestRepository extends JpaRepository<BookingRequest, Long> {

    List<BookingRequest> findByStatus(BookingStatus status);

    List<BookingRequest> findByFacultyEmail(String facultyEmail);

    long countByStatus(BookingStatus status);
}
