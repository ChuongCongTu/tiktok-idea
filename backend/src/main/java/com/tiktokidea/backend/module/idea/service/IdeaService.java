package com.tiktokidea.backend.module.idea.service;

import com.tiktokidea.backend.common.exception.ResourceNotFoundException;
import com.tiktokidea.backend.module.category.entity.Category;
import com.tiktokidea.backend.module.category.repository.CategoryRepository;
import com.tiktokidea.backend.module.idea.dto.ChangeStatusRequest;
import com.tiktokidea.backend.module.idea.dto.IdeaRequest;
import com.tiktokidea.backend.module.idea.dto.IdeaResponse;
import com.tiktokidea.backend.module.idea.entity.Idea;
import com.tiktokidea.backend.module.idea.entity.IdeaStatus;
import com.tiktokidea.backend.module.idea.repository.IdeaRepository;
import com.tiktokidea.backend.module.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class IdeaService {

    private final IdeaRepository ideaRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;

    @Transactional
    public IdeaResponse create(Long userId, IdeaRequest request) {
        Category category = resolveCategory(userId, request.getCategoryId());
        Idea idea = Idea.builder()
                .user(userRepository.getReferenceById(userId))
                .title(request.getTitle())
                .hook(request.getHook())
                .script(request.getScript())
                .caption(request.getCaption())
                .hashtags(request.getHashtags())
                .notes(request.getNotes())
                .status(request.getStatus() != null ? request.getStatus() : IdeaStatus.DRAFT)
                .scheduledAt(request.getScheduledAt())
                .tiktokVideoUrl(request.getTiktokVideoUrl())
                .category(category)
                .build();

        Idea saved = ideaRepository.save(idea);
        return IdeaResponse.from(saved);
    }

    public Page<IdeaResponse> search(Long userId, IdeaStatus status, String search,
                                     Long categoryId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size,
                Sort.by(Sort.Direction.DESC, "createdAt"));
        return ideaRepository.search(userId, status, search, categoryId, pageable)
                .map(IdeaResponse::from);
    }

    public IdeaResponse getById(Long userId, Long id) {
        Idea idea = ideaRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Không tìm thấy ý tưởng với id: " + id));
        return IdeaResponse.from(idea);
    }

    @Transactional
    public IdeaResponse update(Long userId, Long id, IdeaRequest request) {
        Idea idea = ideaRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Không tìm thấy ý tưởng với id: " + id));

        idea.setTitle(request.getTitle());
        idea.setHook(request.getHook());
        idea.setScript(request.getScript());
        idea.setCaption(request.getCaption());
        idea.setHashtags(request.getHashtags());
        idea.setNotes(request.getNotes());

        if (request.getStatus() != null) {
            idea.setStatus(request.getStatus());
        }

        idea.setScheduledAt(request.getScheduledAt());
        idea.setTiktokVideoUrl(request.getTiktokVideoUrl());
        idea.setCategory(resolveCategory(userId, request.getCategoryId()));

        return IdeaResponse.from(idea);
    }

    @Transactional
    public void delete(Long userId, Long id) {
        Idea idea = ideaRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Không tìm thấy ý tưởng với id: " + id));
        ideaRepository.delete(idea);
    }

    @Transactional
    public IdeaResponse changeStatus(Long userId, Long id, ChangeStatusRequest request) {
        Idea idea = ideaRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Không tìm thấy ý tưởng với id: " + id));

        idea.setStatus(request.getStatus());

        // Khi chuyển sang POSTED, tự động set thời gian đăng và lưu URL nếu có
        if (request.getStatus() == IdeaStatus.POSTED) {
            if (idea.getPostedAt() == null) {
                idea.setPostedAt(LocalDateTime.now());
            }
            if (request.getTiktokVideoUrl() != null) {
                idea.setTiktokVideoUrl(request.getTiktokVideoUrl());
            }
        }

        return IdeaResponse.from(idea);
    }

    private Category resolveCategory(Long userId, Long categoryId) {
        if (categoryId == null) return null;
        return categoryRepository.findByIdAndUserId(categoryId, userId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Không tìm thấy danh mục với id: " + categoryId));
    }
}