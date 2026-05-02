package com.tiktokidea.backend.module.idea.controller;

import com.tiktokidea.backend.common.response.ApiResponse;
import com.tiktokidea.backend.module.idea.dto.IdeaMediaResponse;
import com.tiktokidea.backend.module.idea.service.IdeaMediaService;
import com.tiktokidea.backend.security.CustomUserDetails;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/ideas/{ideaId}/media")
@RequiredArgsConstructor
public class IdeaMediaController {

    private final IdeaMediaService ideaMediaService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<IdeaMediaResponse> upload(
            @AuthenticationPrincipal CustomUserDetails user,
            @PathVariable Long ideaId,
            @RequestParam("file") MultipartFile file) {
        return ApiResponse.ok(
                ideaMediaService.upload(user.getId(), ideaId, file),
                "Upload file thành công"
        );
    }

    @DeleteMapping("/{mediaId}")
    public ApiResponse<Void> delete(
            @AuthenticationPrincipal CustomUserDetails user,
            @PathVariable Long ideaId,
            @PathVariable Long mediaId) {
        ideaMediaService.delete(user.getId(), ideaId, mediaId);
        return ApiResponse.ok(null, "Xóa file thành công");
    }

    @GetMapping("/{mediaId}")
    public ResponseEntity<byte[]> download(
            @AuthenticationPrincipal CustomUserDetails user,
            @PathVariable Long ideaId,
            @PathVariable Long mediaId) {
        IdeaMediaService.FileData fileData =
                ideaMediaService.getFileData(user.getId(), ideaId, mediaId);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(fileData.mimeType()))
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "inline; filename=\"" + fileData.fileName() + "\"")
                .body(fileData.data());
    }
}
