package com.moviereservation.modules.auth.service;

import com.moviereservation.modules.auth.dto.CustomerRegistrationRequest;
import com.moviereservation.modules.auth.dto.LoginRequest;
import com.moviereservation.modules.auth.dto.LoginResponse;

public interface AuthService {
    LoginResponse login(LoginRequest request);
    LoginResponse registerCustomer(CustomerRegistrationRequest request);
    
    // OTP & Password Reset
    String requestPasswordReset(String email);
    boolean verifyAndResetPassword(String email, String otpCode, String newPassword);
}
