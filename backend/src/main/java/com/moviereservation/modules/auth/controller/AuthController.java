package com.moviereservation.modules.auth.controller;

import com.moviereservation.common.ApiResponse;
import com.moviereservation.modules.auth.dto.CustomerRegistrationRequest;
import com.moviereservation.modules.auth.dto.ForgotPasswordRequest;
import com.moviereservation.modules.auth.dto.LoginRequest;
import com.moviereservation.modules.auth.dto.LoginResponse;
import com.moviereservation.modules.auth.dto.VerifyOtpRequest;
import com.moviereservation.modules.auth.service.AuthService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")

public class AuthController {
    @org.springframework.beans.factory.annotation.Value("${app.demo.password-reset:false}") private boolean demoReset;
    @PostMapping("/logout")
    public ApiResponse<String> logout(jakarta.servlet.http.HttpServletRequest request) {
        if(request.getSession(false)!=null) request.getSession(false).invalidate();
        return ApiResponse.ok("Signed out", "");
    }


    private static final Logger log = LoggerFactory.getLogger(AuthController.class);

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<LoginResponse>> login(@RequestBody LoginRequest request, jakarta.servlet.http.HttpServletRequest http) {
        log.info("REST: /api/auth/login for email={}", request.getEmail());
        LoginResponse response = authService.login(request);
        if(http.getSession(false)!=null) http.getSession(false).invalidate();
        var session=http.getSession(true);
        session.setAttribute("userId",response.getUserId());
        session.setAttribute("role",response.getRole());
        return ResponseEntity.ok(ApiResponse.success("Authentication successful", response));
    }

    @PostMapping("/register/customer")
    public ResponseEntity<ApiResponse<LoginResponse>> registerCustomer(@RequestBody CustomerRegistrationRequest request) {
        log.info("REST: /api/auth/register/customer for email={}", request.getEmail());
        LoginResponse response = authService.registerCustomer(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Customer registration successful", response));
    }

    @PostMapping("/forgot-password/request")
    public ResponseEntity<ApiResponse<Map<String, String>>> requestPasswordReset(@RequestBody ForgotPasswordRequest request) {
        log.info("REST: /api/auth/forgot-password/request for email={}", request.getEmail());
        if(!demoReset) throw new com.moviereservation.common.exception.BadRequestException("Email delivery is not configured. For a local demo only, enable DEMO_PASSWORD_RESET.");
        String otp = authService.requestPasswordReset(request.getEmail());
        return ResponseEntity.ok(ApiResponse.success("Local demo code generated (no email sent)", Map.of(
                "email", request.getEmail(),
                "otpPreview", otp, // Provided for testing/demo convenience
                "expiresInMinutes", "15"
        )));
    }

    @PostMapping("/forgot-password/verify")
    public ResponseEntity<ApiResponse<Map<String, String>>> verifyAndResetPassword(@RequestBody VerifyOtpRequest request) {
        log.info("REST: /api/auth/forgot-password/verify for email={}", request.getEmail());
        if(!demoReset) throw new com.moviereservation.common.exception.BadRequestException("Password reset delivery is not configured.");
        authService.verifyAndResetPassword(request.getEmail(), request.getOtpCode(), request.getNewPassword());
        return ResponseEntity.ok(ApiResponse.success("Password reset successfully. Please sign in with your new password.", Map.of(
                "email", request.getEmail(),
                "status", "SUCCESS"
        )));
    }
}
