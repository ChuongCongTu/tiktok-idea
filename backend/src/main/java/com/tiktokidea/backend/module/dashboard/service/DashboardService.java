package com.tiktokidea.backend.module.dashboard.service;

import com.tiktokidea.backend.module.dashboard.dto.DashboardSummaryResponse;
import com.tiktokidea.backend.module.dashboard.dto.IdeaStatsResponse;
import com.tiktokidea.backend.module.idea.dto.IdeaResponse;
import com.tiktokidea.backend.module.idea.entity.IdeaStatus;
import com.tiktokidea.backend.module.idea.repository.IdeaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DashboardService {

    private final IdeaRepository ideaRepository;

    public DashboardSummaryResponse getSummary(Long userId) {
        IdeaStatsResponse stats = buildStats(userId);

        List<IdeaResponse> upcoming = ideaRepository
                .findUpcomingScheduled(userId, LocalDateTime.now(), PageRequest.of(0, 5))
                .stream()
                .map(IdeaResponse::from)
                .toList();

        List<IdeaResponse> recent = ideaRepository
                .findTop5ByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(IdeaResponse::from)
                .toList();

        List<IdeaResponse> posted = ideaRepository
                .findRecentlyPosted(userId, PageRequest.of(0, 5))
                .stream()
                .map(IdeaResponse::from)
                .toList();

        return DashboardSummaryResponse.builder()
                .stats(stats)
                .upcomingScheduled(upcoming)
                .recentIdeas(recent)
                .recentlyPosted(posted)
                .build();
    }

    private IdeaStatsResponse buildStats(Long userId) {
        return IdeaStatsResponse.builder()
                .total(ideaRepository.countByUserId(userId))
                .draft(ideaRepository.countByUserIdAndStatus(userId, IdeaStatus.DRAFT))
                .ready(ideaRepository.countByUserIdAndStatus(userId, IdeaStatus.READY))
                .scheduled(ideaRepository.countByUserIdAndStatus(userId, IdeaStatus.SCHEDULED))
                .posted(ideaRepository.countByUserIdAndStatus(userId, IdeaStatus.POSTED))
                .archived(ideaRepository.countByUserIdAndStatus(userId, IdeaStatus.ARCHIVED))
                .build();
    }
}