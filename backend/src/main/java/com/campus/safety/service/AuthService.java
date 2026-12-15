package com.campus.safety.service;

import com.campus.safety.dto.AuthResponse;
import com.campus.safety.dto.LoginRequest;
import com.campus.safety.dto.StudentRegisterRequest;
import com.campus.safety.dto.UserDto;
import com.campus.safety.entity.Role;
import com.campus.safety.entity.User;
import com.campus.safety.exception.BadRequestException;
import com.campus.safety.exception.DuplicateResourceException;
import com.campus.safety.exception.ResourceNotFoundException;
import com.campus.safety.repository.UserRepository;
import com.campus.safety.security.JwtTokenProvider;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider jwtTokenProvider;
    private final UserService userService;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            JwtTokenProvider jwtTokenProvider,
            UserService userService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtTokenProvider = jwtTokenProvider;
        this.userService = userService;
    }

    @Transactional
    public AuthResponse registerStudent(StudentRegisterRequest request) {
        if (!request.getPassword().equals(request.getConfirmPassword())) {
            throw new BadRequestException("Password and confirm password do not match.");
        }

        String normalizedEmail = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new DuplicateResourceException("An account with this email address already exists.");
        }

        User student = new User();
        student.setFullName(request.getFullName().trim());
        student.setEmail(normalizedEmail);
        student.setCourse(request.getCourse().trim());
        student.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        student.setRole(Role.STUDENT);
        student.setEnabled(true);

        User saved = userRepository.save(student);
        String token = jwtTokenProvider.generateToken(saved.getEmail(), saved.getRole().name());

        return new AuthResponse(token, jwtTokenProvider.getJwtExpirationMs(), userService.toDto(saved));
    }

    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(normalizedEmail, request.getPassword())
        );

        User user = userRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User account not found."));

        String token = jwtTokenProvider.generateToken(user.getEmail(), user.getRole().name());
        return new AuthResponse(token, jwtTokenProvider.getJwtExpirationMs(), userService.toDto(user));
    }

    public UserDto getCurrentUser(String email) {
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("User account not found."));
        return userService.toDto(user);
    }
}
