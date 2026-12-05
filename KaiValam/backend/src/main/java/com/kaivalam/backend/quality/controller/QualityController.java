package com.kaivalam.backend.quality.controller;

import com.kaivalam.backend.artisan.model.ArtisanProfile;
import com.kaivalam.backend.artisan.repository.ArtisanProfileRepository;
import com.kaivalam.backend.common.constants.AppConstants;
import com.kaivalam.backend.common.exception.ResourceNotFoundException;
import com.kaivalam.backend.common.response.ApiResponse;
import com.kaivalam.backend.common.util.SecurityUtils;
import com.kaivalam.backend.quality.model.QualityInspection;
import com.kaivalam.backend.quality.model.ReworkTask;
import com.kaivalam.backend.quality.repository.QualityInspectionRepository;
import com.kaivalam.backend.quality.repository.ReworkTaskRepository;
import com.kaivalam.backend.quality.service.QualityService;
import com.kaivalam.backend.security.UserPrincipal;
import com.kaivalam.backend.user.model.Role;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.Setter;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping(AppConstants.API_V1)
@RequiredArgsConstructor
@Tag(name = "Quality Inspection & Rework", description = "Quality inspection queue, immutable history, and rework tasks")
public class QualityController {

    private final QualityInspectionRepository inspectionRepository;
    private final ReworkTaskRepository reworkTaskRepository;
    private final ArtisanProfileRepository artisanProfileRepository;
    private final QualityService qualityService;

    @GetMapping("/quality-inspections")
    @PreAuthorize("hasAnyRole('ADMIN','ARTISAN')")
    @Operation(summary = "List quality inspections (scoped for ARTISAN)")
    public ApiResponse<List<QualityInspection>> listInspections() {
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        if (current.getRole() == Role.ARTISAN) {
            ArtisanProfile artisan = artisanProfileRepository.findByUserId(current.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Artisan profile not found."));
            return ApiResponse.ok(inspectionRepository.findByArtisanProfileIdOrderByCreatedAtDesc(artisan.getId()));
        }
        return ApiResponse.ok(inspectionRepository.findAllByOrderByCreatedAtDesc());
    }

    @PostMapping("/quality-inspections/{id}/record")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Record inspection result, trigger rework if needed, and accrue accepted earnings (Admin only)")
    public ApiResponse<QualityInspection> record(@PathVariable String id, @Valid @RequestBody RecordInspectionRequest req) {
        return ApiResponse.ok("Quality inspection recorded", qualityService.submitInspectionResult(
                id,
                req.getInspectedQty(),
                req.getPassedQty(),
                req.getRejectedQty(),
                req.getDefects(),
                req.getRemarks(),
                req.getEvidenceImageUrls(),
                req.getInspectionDate(),
                req.getFailAction(),
                req.getReworkArtisanProfileId()
        ));
    }

    @GetMapping("/rework-tasks")
    @PreAuthorize("hasAnyRole('ADMIN','ARTISAN')")
    @Operation(summary = "List rework tasks (scoped for ARTISAN)")
    public ApiResponse<List<ReworkTask>> listReworkTasks() {
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        if (current.getRole() == Role.ARTISAN) {
            ArtisanProfile artisan = artisanProfileRepository.findByUserId(current.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Artisan profile not found."));
            return ApiResponse.ok(reworkTaskRepository.findByArtisanProfileIdOrderByCreatedAtDesc(artisan.getId()));
        }
        return ApiResponse.ok(reworkTaskRepository.findAllByOrderByCreatedAtDesc());
    }

    @Getter @Setter
    public static class RecordInspectionRequest {
        @Min(1)
        private int inspectedQty;
        @Min(0)
        private int passedQty;
        @Min(0)
        private int rejectedQty;
        private List<QualityInspection.DefectEntry> defects;
        private String remarks;
        private List<String> evidenceImageUrls;
        private LocalDate inspectionDate;
        private String failAction = "REWORK_REQUIRED";
        private String reworkArtisanProfileId;
    }
}

