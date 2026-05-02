package com.tiktokidea.backend.module.idea.controller;

import com.tiktokidea.backend.common.response.ApiResponse;
import com.tiktokidea.backend.module.idea.dto.ChangeStatusRequest;
import com.tiktokidea.backend.module.idea.dto.IdeaRequest;
import com.tiktokidea.backend.module.idea.dto.IdeaResponse;
import com.tiktokidea.backend.module.idea.entity.IdeaStatus;
import com.tiktokidea.backend.module.idea.service.IdeaService;
import com.tiktokidea.backend.security.CustomUserDetails;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ideas")
@RequiredArgsConstructor
public class IdeaController {

    private final IdeaService ideaService;

    @GetMapping
    public ApiResponse<Page<IdeaResponse>> list(
            @AuthenticationPrincipal CustomUserDetails user,
            @RequestParam(required = false) IdeaStatus status,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ApiResponse.ok(
                ideaService.search(user.getId(), status, search, categoryId, page, size)
        );
    }

    @GetMapping("/{id}")
    public ApiResponse<IdeaResponse> getOne(
            @AuthenticationPrincipal CustomUserDetails user,
            @PathVariable Long id) {
        return ApiResponse.ok(ideaService.getById(user.getId(), id));
    }

    @PostMapping
    public ApiResponse<IdeaResponse> create(
            @AuthenticationPrincipal CustomUserDetails user,
            @Valid @RequestBody IdeaRequest request) {
        return ApiResponse.ok(
                ideaService.create(user.getId(), request),
                "Tạo ý tưởng thành công"
        );
    }

    @PutMapping("/{id}")
    public ApiResponse<IdeaResponse> update(
            @AuthenticationPrincipal CustomUserDetails user,
            @PathVariable Long id,
            @Valid @RequestBody IdeaRequest request) {
        return ApiResponse.ok(
                ideaService.update(user.getId(), id, request),
                "Cập nhật thành công"
        );
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(
            @AuthenticationPrincipal CustomUserDetails user,
            @PathVariable Long id) {
        ideaService.delete(user.getId(), id);
        return ApiResponse.ok(null, "Xóa thành công");
    }

    @PatchMapping("/{id}/status")
    public ApiResponse<IdeaResponse> changeStatus(
            @AuthenticationPrincipal CustomUserDetails user,
            @PathVariable Long id,
            @Valid @RequestBody ChangeStatusRequest request) {
        return ApiResponse.ok(
                ideaService.changeStatus(user.getId(), id, request),
                "Đổi trạng thái thành công"
        );
    }
}