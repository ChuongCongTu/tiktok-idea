package com.tiktokidea.backend.module.auth.controller;

import com.tiktokidea.backend.common.response.ApiResponse;
import com.tiktokidea.backend.module.auth.dto.AuthResponse;
import com.tiktokidea.backend.module.auth.dto.LoginRequest;
import com.tiktokidea.backend.module.auth.dto.RegisterRequest;
import com.tiktokidea.backend.module.auth.service.AuthService;
import com.tiktokidea.backend.security.CustomUserDetails;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public ApiResponse<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ApiResponse.ok(authService.register(request), "Đăng ký thành công");
    }

    @PostMapping("/login")
    public ApiResponse<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ApiResponse.ok(authService.login(request), "Đăng nhập thành công");
    }

    @GetMapping("/me")
    public ApiResponse<Map<String, Object>> getCurrentUser(
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        return ApiResponse.ok(Map.of(
                "id", userDetails.getId(),
                "email", userDetails.getEmail(),
                "authorities", userDetails.getAuthorities()
        ));
    }
}