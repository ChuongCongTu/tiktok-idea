package com.tiktokidea.backend.module.idea.dto;

import com.tiktokidea.backend.module.idea.entity.IdeaStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ChangeStatusRequest {

    @NotNull(message = "Status không được để trống")
    private IdeaStatus status;

    private String tiktokVideoUrl;
}