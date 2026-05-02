package com.tiktokidea.backend.module.category.controller;

import com.tiktokidea.backend.common.response.ApiResponse;
import com.tiktokidea.backend.module.category.dto.CategoryRequest;
import com.tiktokidea.backend.module.category.dto.CategoryResponse;
import com.tiktokidea.backend.module.category.service.CategoryService;
import com.tiktokidea.backend.security.CustomUserDetails;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryService categoryService;

    @GetMapping
    public ApiResponse<List<CategoryResponse>> list(
            @AuthenticationPrincipal CustomUserDetails user) {
        return ApiResponse.ok(categoryService.getAll(user.getId()));
    }

    @GetMapping("/{id}")
    public ApiResponse<CategoryResponse> getOne(
            @AuthenticationPrincipal CustomUserDetails user,
            @PathVariable Long id) {
        return ApiResponse.ok(categoryService.getById(user.getId(), id));
    }

    @PostMapping
    public ApiResponse<CategoryResponse> create(
            @AuthenticationPrincipal CustomUserDetails user,
            @Valid @RequestBody CategoryRequest request) {
        return ApiResponse.ok(
                categoryService.create(user.getId(), request),
                "Tạo danh mục thành công"
        );
    }

    @PutMapping("/{id}")
    public ApiResponse<CategoryResponse> update(
            @AuthenticationPrincipal CustomUserDetails user,
            @PathVariable Long id,
            @Valid @RequestBody CategoryRequest request) {
        return ApiResponse.ok(
                categoryService.update(user.getId(), id, request),
                "Cập nhật danh mục thành công"
        );
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(
            @AuthenticationPrincipal CustomUserDetails user,
            @PathVariable Long id) {
        categoryService.delete(user.getId(), id);
        return ApiResponse.ok(null, "Xóa danh mục thành công");
    }
}
