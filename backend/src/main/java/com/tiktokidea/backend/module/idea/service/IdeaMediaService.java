package com.tiktokidea.backend.module.idea.service;

import com.tiktokidea.backend.common.exception.ResourceNotFoundException;
import com.tiktokidea.backend.module.idea.dto.IdeaMediaResponse;
import com.tiktokidea.backend.module.idea.entity.Idea;
import com.tiktokidea.backend.module.idea.entity.IdeaMedia;
import com.tiktokidea.backend.module.idea.repository.IdeaMediaRepository;
import com.tiktokidea.backend.module.idea.repository.IdeaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class IdeaMediaService {

    private static final Set<String> ALLOWED_TYPES = Set.of(
            "image/jpeg", "image/png", "image/gif", "image/webp",
            "video/mp4", "video/quicktime", "video/webm"
    );
    private static final long MAX_IMAGE_SIZE = 10L * 1024 * 1024;
    private static final long MAX_VIDEO_SIZE = 50L * 1024 * 1024;

    private final IdeaMediaRepository ideaMediaRepository;
    private final IdeaRepository ideaRepository;

    @Transactional
    public IdeaMediaResponse upload(Long userId, Long ideaId, MultipartFile file) {
        Idea idea = ideaRepository.findByIdAndUserId(ideaId, userId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Không tìm thấy ý tưởng với id: " + ideaId));

        String mimeType = file.getContentType();
        if (mimeType == null || !ALLOWED_TYPES.contains(mimeType)) {
            throw new IllegalArgumentException(
                    "Định dạng file không hỗ trợ. Chỉ chấp nhận: JPEG, PNG, GIF, WebP, MP4, MOV, WebM");
        }

        String mediaType = mimeType.startsWith("video/") ? "VIDEO" : "IMAGE";
        long maxSize = "VIDEO".equals(mediaType) ? MAX_VIDEO_SIZE : MAX_IMAGE_SIZE;
        if (file.getSize() > maxSize) {
            String limit = "VIDEO".equals(mediaType) ? "50MB" : "10MB";
            throw new IllegalArgumentException("File quá lớn. Giới hạn: " + limit);
        }

        try {
            IdeaMedia media = IdeaMedia.builder()
                    .idea(idea)
                    .fileData(file.getBytes())
                    .fileName(file.getOriginalFilename() != null ? file.getOriginalFilename() : "file")
                    .mimeType(mimeType)
                    .fileSize(file.getSize())
                    .mediaType(mediaType)
                    .build();

            IdeaMedia saved = ideaMediaRepository.save(media);
            return IdeaMediaResponse.builder()
                    .id(saved.getId())
                    .ideaId(ideaId)
                    .fileName(saved.getFileName())
                    .mimeType(saved.getMimeType())
                    .fileSize(saved.getFileSize())
                    .mediaType(saved.getMediaType())
                    .createdAt(saved.getCreatedAt())
                    .build();
        } catch (IOException e) {
            throw new RuntimeException("Lỗi khi đọc file upload", e);
        }
    }

    @Transactional
    public void delete(Long userId, Long ideaId, Long mediaId) {
        if (!ideaMediaRepository.existsByIdAndIdeaIdAndUserId(mediaId, ideaId, userId)) {
            throw new ResourceNotFoundException("Không tìm thấy media với id: " + mediaId);
        }
        ideaMediaRepository.deleteById(mediaId);
    }

    public record FileData(byte[] data, String mimeType, String fileName) {}

    public FileData getFileData(Long userId, Long ideaId, Long mediaId) {
        IdeaMediaResponse meta = ideaMediaRepository
                .findMetadataByIdeaIdAndUserId(ideaId, userId).stream()
                .filter(m -> m.getId().equals(mediaId))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Không tìm thấy media với id: " + mediaId));

        byte[] data = ideaMediaRepository
                .findFileDataByIdAndIdeaIdAndUserId(mediaId, ideaId, userId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Không tìm thấy media với id: " + mediaId));

        return new FileData(data, meta.getMimeType(), meta.getFileName());
    }
}
