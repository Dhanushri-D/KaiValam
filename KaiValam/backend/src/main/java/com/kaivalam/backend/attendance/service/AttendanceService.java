package com.kaivalam.backend.attendance.service;

import com.kaivalam.backend.artisan.model.ArtisanProfile;
import com.kaivalam.backend.artisan.repository.ArtisanProfileRepository;
import com.kaivalam.backend.attendance.model.AttendanceRecord;
import com.kaivalam.backend.attendance.repository.AttendanceRecordRepository;
import com.kaivalam.backend.common.exception.BadRequestException;
import com.kaivalam.backend.common.exception.ForbiddenException;
import com.kaivalam.backend.common.exception.ResourceNotFoundException;
import com.kaivalam.backend.common.util.SecurityUtils;
import com.kaivalam.backend.security.UserPrincipal;
import com.kaivalam.backend.user.model.Role;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AttendanceService {

    private static final List<String> VALID_STATUSES = List.of("PRESENT", "HALF_DAY", "ABSENT", "LEAVE");

    private final AttendanceRecordRepository attendanceRepository;
    private final ArtisanProfileRepository artisanProfileRepository;

    public AttendanceRecord markAttendance(String artisanProfileId, LocalDate date, String status, String reason) {
        if (!VALID_STATUSES.contains(status)) {
            throw new BadRequestException("Invalid attendance status. Allowed: PRESENT, HALF_DAY, ABSENT, LEAVE.");
        }
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        ArtisanProfile artisan;

        if (current.getRole() == Role.ARTISAN) {
            artisan = artisanProfileRepository.findByUserId(current.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Artisan profile not found."));
            if (artisanProfileId != null && !artisanProfileId.isBlank() && !artisan.getId().equals(artisanProfileId)) {
                throw new ForbiddenException("Artisans can only mark their own attendance.");
            }
        } else {
            artisan = artisanProfileRepository.findById(artisanProfileId)
                    .orElseThrow(() -> new ResourceNotFoundException("Artisan profile not found."));
        }

        LocalDate targetDate = date != null ? date : LocalDate.now();
        AttendanceRecord existing = attendanceRepository
                .findByArtisanProfileIdAndAttendanceDate(artisan.getId(), targetDate)
                .orElse(null);

        if (existing == null) {
            return attendanceRepository.save(AttendanceRecord.builder()
                    .artisanProfileId(artisan.getId())
                    .artisanNameSnapshot(artisan.getFullName())
                    .attendanceDate(targetDate)
                    .status(status)
                    .checkInTime("PRESENT".equals(status) || "HALF_DAY".equals(status) ? Instant.now() : null)
                    .build());
        }

        if (current.getRole() != Role.ADMIN && !existing.getStatus().equals(status)) {
            // Artisans cannot overwrite a locked historical record by admin
            if (existing.getCorrectedByAdminUserId() != null) {
                throw new ForbiddenException("Admin-verified attendance records can only be corrected by an administrator.");
            }
        }

        String previousStatus = existing.getStatus();
        if (!previousStatus.equals(status)) {
            existing.getCorrectionHistory().add(AttendanceRecord.AttendanceCorrection.builder()
                    .previousStatus(previousStatus)
                    .newStatus(status)
                    .reason(reason != null && !reason.isBlank() ? reason : "Attendance updated")
                    .correctedByUserId(current.getId())
                    .correctedAt(Instant.now())
                    .build());
            if (current.getRole() == Role.ADMIN) {
                existing.setCorrectedByAdminUserId(current.getId());
            }
        }
        existing.setStatus(status);
        return attendanceRepository.save(existing);
    }

    public List<AttendanceRecord> listForCurrentUser(LocalDate date) {
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        if (current.getRole() == Role.ARTISAN) {
            ArtisanProfile artisan = artisanProfileRepository.findByUserId(current.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Artisan profile not found."));
            return attendanceRepository.findByArtisanProfileIdOrderByAttendanceDateDesc(artisan.getId());
        }
        if (date != null) {
            return attendanceRepository.findByAttendanceDateOrderByArtisanNameSnapshotAsc(date);
        }
        return attendanceRepository.findAllByOrderByAttendanceDateDesc();
    }
}

