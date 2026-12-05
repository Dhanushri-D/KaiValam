package com.kaivalam.backend.analytics.controller;

import com.kaivalam.backend.analytics.service.AnalyticsService;
import com.kaivalam.backend.common.constants.AppConstants;
import com.kaivalam.backend.common.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping(AppConstants.API_V1 + "/analytics")
@PreAuthorize("hasAnyRole('ADMIN','ARTISAN')")
@RequiredArgsConstructor
@Tag(name = "Analytics & Rule-Based Assistant", description = "Operational reports and rule-based ERP recommendations")
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    @GetMapping("/reports")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Get cluster procurement and quality operational reports")
    public ApiResponse<Map<String, Object>> reports() {
        return ApiResponse.ok(analyticsService.buildOperationalReports());
    }

    @GetMapping("/ai-insights")
    @Operation(summary = "Get rule-based operational insights from live MongoDB ERP records")
    public ApiResponse<Map<String, Object>> insights() {
        return ApiResponse.ok(analyticsService.buildRuleBasedInsights());
    }

    @PostMapping("/ai-chat")
    @Operation(summary = "Query rule-based operational assistant")
    public ApiResponse<Map<String, Object>> chat(@RequestBody Map<String, String> body) {
        return ApiResponse.ok(analyticsService.answerRuleBasedPrompt(body.get("query")));
    }
}

