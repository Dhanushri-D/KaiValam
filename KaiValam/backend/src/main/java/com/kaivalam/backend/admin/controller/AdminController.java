package com.kaivalam.backend.admin.controller;

import com.kaivalam.backend.admin.service.AdminService;
import com.kaivalam.backend.audit.model.AuditLog;
import com.kaivalam.backend.audit.repository.AuditLogRepository;
import com.kaivalam.backend.cluster.model.Cluster;
import com.kaivalam.backend.cluster.repository.ClusterRepository;
import com.kaivalam.backend.common.constants.AppConstants;
import com.kaivalam.backend.common.response.ApiResponse;
import com.kaivalam.backend.common.response.PageResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping(AppConstants.API_V1 + "/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
@Tag(name = "Admin Control Center", description = "Database-driven cluster KPIs, clusters, and audit logs")
public class AdminController {

    private final AdminService adminService;
    private final ClusterRepository clusterRepository;
    private final AuditLogRepository auditLogRepository;

    @GetMapping("/dashboard")
    @Operation(summary = "Get real database-driven cluster dashboard KPIs")
    public ApiResponse<Map<String, Object>> dashboard() {
        return ApiResponse.ok(adminService.getDashboardMetrics());
    }

    @GetMapping("/clusters")
    @Operation(summary = "List artisan clusters")
    public ApiResponse<List<Cluster>> listClusters() {
        return ApiResponse.ok(clusterRepository.findAll());
    }

    @GetMapping("/audit-logs")
    @Operation(summary = "List recent security and ERP audit logs")
    public ApiResponse<PageResponse<AuditLog>> auditLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "30") int size
    ) {
        return ApiResponse.ok(PageResponse.from(
                auditLogRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(Math.max(0, page), Math.min(100, size)))
        ));
    }
}

