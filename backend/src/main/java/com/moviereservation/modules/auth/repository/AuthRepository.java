package com.moviereservation.modules.auth.repository;

import com.moviereservation.modules.auth.model.CustomerProfile;
import com.moviereservation.modules.auth.model.User;
import com.moviereservation.modules.auth.model.UserRole;

import java.util.Optional;

public interface AuthRepository {
    Optional<User> findByEmail(String email);
    Optional<User> findByEmailAndRole(String email, UserRole role);
    Optional<User> findById(Long userId);
    Long createUser(User user);
    void createCustomerProfile(CustomerProfile profile);
    Optional<CustomerProfile> findProfileByUserId(Long userId);
    
    // Forgot password and OTP flows
    void createPasswordResetOtp(Long userId, String otpCode, int expirationMinutes);
    boolean verifyOtp(String email, String otpCode);
    void updatePassword(String email, String encodedPassword);
    void markOtpAsUsed(String email, String otpCode);
}
