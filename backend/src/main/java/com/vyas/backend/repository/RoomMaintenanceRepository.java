package com.vyas.backend.repository;

import com.vyas.backend.entity.RoomMaintenance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface RoomMaintenanceRepository extends JpaRepository<RoomMaintenance, Long> {

    @Query("SELECT m FROM RoomMaintenance m WHERE m.roomId = :roomId AND :date BETWEEN m.startDate AND m.endDate")
    List<RoomMaintenance> findActiveMaintenance(String roomId, LocalDate date);
}
