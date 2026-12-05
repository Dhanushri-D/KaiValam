package com.kaivalam.backend.attendance.repository;

import com.kaivalam.backend.attendance.model.AttendanceRecord;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface AttendanceRecordRepository extends MongoRepository<AttendanceRecord, String> {
    Optional<AttendanceRecord> findByArtisanProfileIdAndAttendanceDate(String artisanProfileId, LocalDate attendanceDate);
    List<AttendanceRecord> findByArtisanProfileIdOrderByAttendanceDateDesc(String artisanProfileId);
    List<AttendanceRecord> findByAttendanceDateOrderByArtisanNameSnapshotAsc(LocalDate attendanceDate);
    List<AttendanceRecord> findAllByOrderByAttendanceDateDesc();
}

