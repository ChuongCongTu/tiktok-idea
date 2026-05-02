package com.tiktokidea.backend.module.idea.dto;

import com.tiktokidea.backend.module.idea.entity.IdeaStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class IdeaRequest {

    @NotBlank(message = "Tiêu đề không được để trống")
    @Size(max = 255, message = "Tiêu đề tối đa 255 ký tự")
    private String title;

    private String hook;
    private String script;
    private String caption;
    private String hashtags;
    private String notes;

    private IdeaStatus status;

    private LocalDateTime scheduledAt;

    private String tiktokVideoUrl;

    private Long categoryId;
}