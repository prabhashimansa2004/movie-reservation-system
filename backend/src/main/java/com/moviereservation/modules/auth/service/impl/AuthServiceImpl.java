package com.moviereservation.modules.auth.service.impl;

import com.moviereservation.common.exception.BadRequestException;
import com.moviereservation.common.exception.ResourceNotFoundException;
import com.moviereservation.modules.auth.dto.CustomerRegistrationRequest;
import com.moviereservation.modules.auth.dto.LoginRequest;
import com.moviereservation.modules.auth.dto.LoginResponse;
import com.moviereservation.modules.auth.model.CustomerProfile;
import com.moviereservation.modules.auth.model.User;
import com.moviereservation.modules.auth.model.UserRole;
import com.moviereservation.modules.auth.repository.AuthRepository;
import com.moviereservation.modules.auth.service.AuthService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.util.Optional;
import java.util.UUID;

@Service
public class AuthServiceImpl implements AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthServiceImpl.class);

    private final AuthRepository authRepository;
    private final PasswordEncoder passwordEncoder;
    private final SecureRandom secureRandom = new SecureRandom();

    public AuthServiceImpl(AuthRepository authRepository, PasswordEncoder passwordEncoder) {
        this.authRepository = authRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional(readOnly = true)
    public LoginResponse login(LoginRequest request) {
        log.info("Attempting login for email={}", request.getEmail());

        Optional<User> userOpt;
        if (request.getExpectedRole() != null && !request.getExpectedRole().isBlank()) {
            try {
                UserRole role = UserRole.valueOf(request.getExpectedRole().toUpperCase());
                userOpt = authRepository.findByEmailAndRole(request.getEmail(), role);
            } catch (IllegalArgumentException e) {
                throw new BadRequestException("Unknown account role.");
            }
        } else {
            userOpt = authRepository.findByEmail(request.getEmail());
        }

        if (userOpt.isEmpty()) {
            throw new BadRequestException("Invalid email or password.");
        }

        User user = userOpt.get();

        if (Boolean.FALSE.equals(user.getIsActive())) {
            throw new BadRequestException("Account is inactive. Please contact support.");
        }

        // Validate password using BCrypt
        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new BadRequestException("Invalid email or password.");
        }



        return LoginResponse.builder()
                .userId(user.getUserId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole().name())
                .token(null)
                .build();
    }

    @Override
    @Transactional
    public LoginResponse registerCustomer(CustomerRegistrationRequest request) {
        if(request.getName()==null || request.getName().isBlank() || request.getName().length()>120 || request.getEmail()==null || !request.getEmail().contains("@") || request.getEmail().length()>100 || request.getPassword()==null || request.getPassword().length()<8)throw new BadRequestException("Name, valid email, and password of at least 8 characters are required.");
        request.setName(request.getName().trim());request.setEmail(request.getEmail().trim());
        log.info("Registering customer with email={}", request.getEmail());

        if (authRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new BadRequestException("An account with this email already exists.");
        }

        String encodedPassword = passwordEncoder.encode(request.getPassword());

        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .passwordHash(encodedPassword)
                .role(UserRole.CUSTOMER)
                .isActive(true)
                .build();

        Long userId = authRepository.createUser(user);

        CustomerProfile profile = CustomerProfile.builder()
                .userId(userId)
                .phoneNumber(request.getPhoneNumber())
                .preferredGenres(request.getPreferredGenres())
                .build();

        authRepository.createCustomerProfile(profile);



        return LoginResponse.builder()
                .userId(userId)
                .name(user.getName())
                .email(user.getEmail())
                .role(UserRole.CUSTOMER.name())
                .phoneNumber(request.getPhoneNumber())
                .preferredGenres(request.getPreferredGenres())
                .token(null)
                .build();
    }

    @Override
    @Transactional
    public String requestPasswordReset(String email) {
        User user = authRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("No account found with email: " + email));

        // Generate 6-digit numeric OTP code
        int code = 100000 + secureRandom.nextInt(900000);
        String otpCode = String.valueOf(code);

        // Store OTP with 15-minute expiration
        authRepository.createPasswordResetOtp(user.getUserId(), otpCode, 15);
        log.info("Password reset code generated");
        return otpCode;
    }

    @Override
    @Transactional
    public boolean verifyAndResetPassword(String email, String otpCode, String newPassword) {
        if(newPassword==null || newPassword.length()<8) throw new BadRequestException("Password must be at least 8 characters.");
        if (!authRepository.verifyOtp(email, otpCode)) {
            throw new BadRequestException("Invalid or expired verification OTP code.");
        }

        String encodedPassword = passwordEncoder.encode(newPassword);
        authRepository.updatePassword(email, encodedPassword);
        authRepository.markOtpAsUsed(email, otpCode);
        log.info("Password reset successfully completed for email={}", email);
        return true;
    }
}
