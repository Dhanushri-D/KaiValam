package com.kaivalam.backend.production.controller;

import com.kaivalam.backend.artisan.model.ArtisanProfile;
import com.kaivalam.backend.artisan.repository.ArtisanProfileRepository;
import com.kaivalam.backend.common.constants.AppConstants;
import com.kaivalam.backend.common.exception.ResourceNotFoundException;
import com.kaivalam.backend.common.response.ApiResponse;
import com.kaivalam.backend.common.util.SecurityUtils;
import com.kaivalam.backend.production.model.ProductionPlan;
import com.kaivalam.backend.production.model.ProductionTask;
import com.kaivalam.backend.production.repository.ProductionPlanRepository;
import com.kaivalam.backend.production.repository.ProductionTaskRepository;
import com.kaivalam.backend.production.service.ProductionService;
import com.kaivalam.backend.security.UserPrincipal;
import com.kaivalam.backend.user.model.Role;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.Setter;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping(AppConstants.API_V1)
@RequiredArgsConstructor
@Tag(name = "Production", description = "Production batches, material reservation, and artisan task tracking")
public class ProductionController {

    private final ProductionPlanRepository planRepository;
    private final ProductionTaskRepository taskRepository;
    private final ArtisanProfileRepository artisanProfileRepository;
    private final ProductionService productionService;

    @GetMapping("/production")
    @PreAuthorize("hasAnyRole('ADMIN','ARTISAN')")
    @Operation(summary = "List production plans/batches")
    public ApiResponse<List<ProductionPlan>> listPlans() {
        return ApiResponse.ok(planRepository.findAllByOrderByCreatedAtDesc());
    }

    @PostMapping("/production")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create a production plan/batch (Admin only)")
    public ApiResponse<ProductionPlan> createPlan(@Valid @RequestBody CreatePlanRequest req) {
        return ApiResponse.ok("Production plan created", productionService.createPlan(
                req.getOrderId(), req.getProductId(), req.getRequiredQty(),
                req.getTargetDate(), req.getPriority(), req.getArtisanProfileId()
        ));
    }

    @PostMapping("/production/{id}/reserve-start")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Reserve BOM materials and start production batch (Admin only)")
    public ApiResponse<ProductionPlan> reserveAndStart(@PathVariable String id) {
        return ApiResponse.ok("Materials reserved and batch started", productionService.reserveAndStart(id));
    }

    @PatchMapping("/production/{id}/lifecycle")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Advance batch lifecycle (packaging/delivery/completion; requires QC approval)")
    public ApiResponse<ProductionPlan> advanceLifecycle(@PathVariable String id, @RequestBody Map<String, String> body) {
        return ApiResponse.ok("Production lifecycle updated",
                productionService.advanceLifecycle(id, body.get("status")));
    }

    @GetMapping("/production-tasks")
    @PreAuthorize("hasAnyRole('ADMIN','ARTISAN')")
    @Operation(summary = "List production & rework tasks (scoped for ARTISAN)")
    public ApiResponse<List<ProductionTask>> listTasks() {
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        if (current.getRole() == Role.ARTISAN) {
            ArtisanProfile artisan = artisanProfileRepository.findByUserId(current.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Artisan profile not found."));
            return ApiResponse.ok(taskRepository.findByArtisanProfileIdOrderByCreatedAtDesc(artisan.getId()));
        }
        return ApiResponse.ok(taskRepository.findAllByOrderByCreatedAtDesc());
    }

    @PatchMapping("/production-tasks/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','ARTISAN')")
    @Operation(summary = "Update task progress or submit completed work to Quality Inspection")
    public ApiResponse<ProductionTask> updateTask(@PathVariable String id, @Valid @RequestBody UpdateTaskRequest req) {
        return ApiResponse.ok("Task updated",
                productionService.updateTask(id, req.getCompletedQty(), req.getStatus(), req.getNotes()));
    }

    @Getter @Setter
    public static class CreatePlanRequest {
        private String orderId;
        @NotBlank(message = "Product ID is required")
        private String productId;
        @Min(value = 1, message = "Required quantity must be at least 1")
        private int requiredQty;
        private LocalDate targetDate;
        private String priority = "NORMAL";
        private String artisanProfileId;
    }

    @Getter @Setter
    public static class UpdateTaskRequest {
        @Min(0)
        private Integer completedQty;
        private String status;
        private String notes;
    }
}

