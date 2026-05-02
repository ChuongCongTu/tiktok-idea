package com.tiktokidea.backend.module.category.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class CategoryRequest {

    @NotBlank(message = "Tên danh mục không được để trống")
    @Size(max = 100, message = "Tên danh mục tối đa 100 ký tự")
    private String name;

    @Pattern(regexp = "^#[0-9A-Fa-f]{6}$", message = "Màu phải là mã hex hợp lệ (vd: #FF5733)")
    private String color;
}
