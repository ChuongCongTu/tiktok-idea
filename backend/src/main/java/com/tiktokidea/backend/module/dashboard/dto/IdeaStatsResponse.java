package com.tiktokidea.backend.module.dashboard.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
@AllArgsConstructor
public class IdeaStatsResponse {
    private long total;
    private long draft;
    private long ready;
    private long scheduled;
    private long posted;
    private long archived;
}