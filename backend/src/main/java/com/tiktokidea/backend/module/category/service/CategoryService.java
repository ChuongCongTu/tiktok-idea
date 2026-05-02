package com.tiktokidea.backend.module.category.service;

import com.tiktokidea.backend.common.exception.ResourceNotFoundException;
import com.tiktokidea.backend.module.category.dto.CategoryRequest;
import com.tiktokidea.backend.module.category.dto.CategoryResponse;
import com.tiktokidea.backend.module.category.entity.Category;
import com.tiktokidea.backend.module.category.repository.CategoryRepository;
import com.tiktokidea.backend.module.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;

    public List<CategoryResponse> getAll(Long userId) {
        return categoryRepository.findByUserIdOrderByNameAsc(userId)
                .stream()
                .map(CategoryResponse::from)
                .toList();
    }

    public CategoryResponse getById(Long userId, Long id) {
        Category category = categoryRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Không tìm thấy danh mục với id: " + id));
        return CategoryResponse.from(category);
    }

    @Transactional
    public CategoryResponse create(Long userId, CategoryRequest request) {
        if (categoryRepository.existsByUserIdAndName(userId, request.getName())) {
            throw new IllegalArgumentException(
                    "Danh mục '" + request.getName() + "' đã tồn tại");
        }
        Category category = Category.builder()
                .user(userRepository.getReferenceById(userId))
                .name(request.getName())
                .color(request.getColor())
                .build();
        return CategoryResponse.from(categoryRepository.save(category));
    }

    @Transactional
    public CategoryResponse update(Long userId, Long id, CategoryRequest request) {
        Category category = categoryRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Không tìm thấy danh mục với id: " + id));
        if (categoryRepository.existsByUserIdAndNameAndIdNot(userId, request.getName(), id)) {
            throw new IllegalArgumentException(
                    "Danh mục '" + request.getName() + "' đã tồn tại");
        }
        category.setName(request.getName());
        category.setColor(request.getColor());
        return CategoryResponse.from(category);
    }

    @Transactional
    public void delete(Long userId, Long id) {
        Category category = categoryRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Không tìm thấy danh mục với id: " + id));
        categoryRepository.delete(category);
    }
}
