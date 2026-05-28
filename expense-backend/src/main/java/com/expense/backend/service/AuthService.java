package com.expense.backend.service;

import com.expense.backend.dto.AuthDto;
import com.expense.backend.exception.BadRequestException;
import com.expense.backend.exception.UnauthorizedException;
import com.expense.backend.model.User;
import com.expense.backend.repository.UserRepository;
import com.expense.backend.security.JwtUtil;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthDto.AuthResponse register(AuthDto.RegisterRequest request, HttpServletResponse response) {
        String normalizedEmail = request.getEmail().toLowerCase().trim();

        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new BadRequestException("User already exists");
        }

        User user = new User();
        user.setName(request.getName());
        user.setEmail(normalizedEmail);
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        User savedUser = userRepository.save(user);

        String token = jwtUtil.generateToken(savedUser.getId(), savedUser.getEmail());
        setAuthCookie(token, response);

        return new AuthDto.AuthResponse(
                true,
                "Registration successful",
                new AuthDto.UserResponse(savedUser.getId(), savedUser.getName(), savedUser.getEmail())
        );
    }

    public AuthDto.AuthResponse login(AuthDto.LoginRequest request, HttpServletResponse response) {
        String normalizedEmail = request.getEmail().toLowerCase().trim();

        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new UnauthorizedException("Invalid credentials"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new UnauthorizedException("Invalid credentials");
        }

        String token = jwtUtil.generateToken(user.getId(), user.getEmail());
        setAuthCookie(token, response);

        return new AuthDto.AuthResponse(
                true,
                "Login successful",
                new AuthDto.UserResponse(user.getId(), user.getName(), user.getEmail())
        );
    }

    public AuthDto.UserResponse getMe(String userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UnauthorizedException("User not found"));
        return new AuthDto.UserResponse(user.getId(), user.getName(), user.getEmail());
    }

    public void logout(HttpServletResponse response) {
        Cookie cookie = new Cookie("auth-token", "");
        cookie.setHttpOnly(true);
        cookie.setPath("/");
        cookie.setMaxAge(0); // expire immediately
        response.addCookie(cookie);
    }

    private void setAuthCookie(String token, HttpServletResponse response) {
        Cookie cookie = new Cookie("auth-token", token);
        cookie.setHttpOnly(true);
        cookie.setPath("/");
        cookie.setMaxAge(60 * 60 * 24 * 30); // 30 days
        // cookie.setSecure(true); // Uncomment in production (HTTPS)
        response.addCookie(cookie);
    }
}
