package com.tiktokidea.backend.module.idea.dto;

import com.tiktokidea.backend.module.idea.entity.Idea;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class IdeaResponse {

    private Long id;
    private String title;
    private String hook;
    private String script;
    private String caption;
    private String hashtags;
    private String notes;
    private String status;
    private LocalDateTime scheduledAt;
    private LocalDateTime postedAt;
    private String tiktokVideoUrl;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private Long categoryId;
    private String categoryName;
    private String categoryColor;
    private List<IdeaMediaResponse> mediaFiles;

    public static IdeaResponse from(Idea idea) {
        return from(idea, List.of());
    }

    public static IdeaResponse from(Idea idea, List<IdeaMediaResponse> mediaFiles) {
        return IdeaResponse.builder()
                .id(idea.getId())
                .title(idea.getTitle())
                .hook(idea.getHook())
                .script(idea.getScript())
                .caption(idea.getCaption())
                .hashtags(idea.getHashtags())
                .notes(idea.getNotes())
                .status(idea.getStatus().name())
                .scheduledAt(idea.getScheduledAt())
                .postedAt(idea.getPostedAt())
                .tiktokVideoUrl(idea.getTiktokVideoUrl())
                .createdAt(idea.getCreatedAt())
                .updatedAt(idea.getUpdatedAt())
                .categoryId(idea.getCategory() != null ? idea.getCategory().getId() : null)
                .categoryName(idea.getCategory() != null ? idea.getCategory().getName() : null)
                .categoryColor(idea.getCategory() != null ? idea.getCategory().getColor() : null)
                .mediaFiles(mediaFiles)
                .build();
    }
}