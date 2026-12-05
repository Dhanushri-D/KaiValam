package com.kaivalam.backend.attendance.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "attendanceRecords")
@CompoundIndex(name = "idx_att_artisan_date", def = "{'artisanProfileId': 1, 'attendanceDate': 1}", unique = true)
public class AttendanceRecord {

    @Id
    private String id;

    private String artisanProfileId;
    private String artisanNameSnapshot;

    @Indexed
    private LocalDate attendanceDate;

    private String status; // PRESENT | HALF_DAY | ABSENT | LEAVE
    private Instant checkInTime;
    private Instant checkOutTime;

    private String correctedByAdminUserId;

    @Builder.Default
    private List<AttendanceCorrection> correctionHistory = new ArrayList<>();

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AttendanceCorrection {
        private String previousStatus;
        private String newStatus;
        private String reason;
        private String correctedByUserId;
        private Instant correctedAt;
    }
}

