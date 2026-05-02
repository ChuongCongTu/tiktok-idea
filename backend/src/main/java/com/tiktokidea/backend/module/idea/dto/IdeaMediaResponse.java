package com.tiktokidea.backend.module.idea.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class IdeaMediaResponse {
    private Long id;
    private Long ideaId;
    private String fileName;
    private String mimeType;
    private Long fileSize;
    private String mediaType;
    private LocalDateTime createdAt;
}
