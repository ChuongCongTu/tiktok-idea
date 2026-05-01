package com.tiktokidea.backend.module.dashboard.controller;

import com.tiktokidea.backend.common.response.ApiResponse;
import com.tiktokidea.backend.module.dashboard.dto.DashboardSummaryResponse;
import com.tiktokidea.backend.module.dashboard.service.DashboardService;
import com.tiktokidea.backend.security.CustomUserDetails;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/summary")
    public ApiResponse<DashboardSummaryResponse> getSummary(
            @AuthenticationPrincipal CustomUserDetails user) {
        return ApiResponse.ok(dashboardService.getSummary(user.getId()));
    }
}