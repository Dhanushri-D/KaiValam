package com.kaivalam.backend.attendance.controller;

import com.kaivalam.backend.attendance.model.AttendanceRecord;
import com.kaivalam.backend.attendance.service.AttendanceService;
import com.kaivalam.backend.common.constants.AppConstants;
import com.kaivalam.backend.common.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.Setter;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping(AppConstants.API_V1 + "/attendance")
@RequiredArgsConstructor
@Tag(name = "Attendance", description = "Daily artisan attendance and admin correction audit log")
public class AttendanceController {

    private final AttendanceService attendanceService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','ARTISAN')")
    @Operation(summary = "List attendance records (scoped for ARTISAN)")
    public ApiResponse<List<AttendanceRecord>> list(@RequestParam(required = false) LocalDate date) {
        return ApiResponse.ok(attendanceService.listForCurrentUser(date));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','ARTISAN')")
    @Operation(summary = "Mark or correct daily attendance")
    public ApiResponse<AttendanceRecord> mark(@Valid @RequestBody MarkAttendanceRequest req) {
        return ApiResponse.ok("Attendance saved", attendanceService.markAttendance(
                req.getArtisanProfileId(), req.getAttendanceDate(), req.getStatus(), req.getReason()
        ));
    }

    @Getter @Setter
    public static class MarkAttendanceRequest {
        private String artisanProfileId;
        private LocalDate attendanceDate;
        @NotBlank(message = "Status is required")
        private String status;
        private String reason;
    }
}

