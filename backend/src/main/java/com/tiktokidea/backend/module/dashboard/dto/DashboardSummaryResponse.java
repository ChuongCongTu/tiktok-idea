package com.tiktokidea.backend.module.dashboard.dto;

import com.tiktokidea.backend.module.idea.dto.IdeaResponse;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
@AllArgsConstructor
public class DashboardSummaryResponse {
    private IdeaStatsResponse stats;
    private List<IdeaResponse> upcomingScheduled;
    private List<IdeaResponse> recentIdeas;
    private List<IdeaResponse> recentlyPosted;
}