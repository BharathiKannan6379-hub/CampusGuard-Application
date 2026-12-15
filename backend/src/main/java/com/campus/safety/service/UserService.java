package com.campus.safety.service;

import com.campus.safety.dto.CreateUserRequest;
import com.campus.safety.dto.UpdateUserRoleRequest;
import com.campus.safety.dto.UserDto;
import com.campus.safety.entity.Department;
import com.campus.safety.entity.Role;
import com.campus.safety.entity.User;
import com.campus.safety.exception.BadRequestException;
import com.campus.safety.exception.DuplicateResourceException;
import com.campus.safety.exception.ResourceNotFoundException;
import com.campus.safety.repository.AnnouncementRepository;
import com.campus.safety.repository.DepartmentRepository;
import com.campus.safety.repository.ReportHistoryRepository;
import com.campus.safety.repository.ReportRepository;
import com.campus.safety.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final ReportRepository reportRepository;
    private final ReportHistoryRepository reportHistoryRepository;
    private final AnnouncementRepository announcementRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(
            UserRepository userRepository,
            DepartmentRepository departmentRepository,
            ReportRepository reportRepository,
            ReportHistoryRepository reportHistoryRepository,
            AnnouncementRepository announcementRepository,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.departmentRepository = departmentRepository;
        this.reportRepository = reportRepository;
        this.reportHistoryRepository = reportHistoryRepository;
        this.announcementRepository = announcementRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public List<UserDto> getAllUsers(Role role, String search) {
        return userRepository.findAll().stream()
                .filter(u -> role == null || u.getRole() == role)
                .filter(u -> search == null || search.isBlank()
                        || u.getFullName().toLowerCase().contains(search.trim().toLowerCase())
                        || u.getEmail().toLowerCase().contains(search.trim().toLowerCase()))
                .map(this::toDto)
                .toList();
    }

    public List<UserDto> getStaffMembers() {
        return userRepository.findByRole(Role.STAFF).stream()
                .filter(u -> Boolean.TRUE.equals(u.getEnabled()))
                .map(this::toDto)
                .toList();
    }

    public UserDto getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        return toDto(user);
    }

    @Transactional
    public UserDto createUser(CreateUserRequest request) {
        String email = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new DuplicateResourceException("An account with this email already exists.");
        }

        User user = new User();
        user.setFullName(request.getFullName().trim());
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setRole(request.getRole());
        user.setCourse(request.getCourse() != null ? request.getCourse().trim() : null);
        user.setEnabled(true);

        if (request.getDepartmentId() != null) {
            Department dept = departmentRepository.findById(request.getDepartmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Department not found."));
            user.setDepartment(dept);
        }

        return toDto(userRepository.save(user));
    }

    @Transactional
    public UserDto toggleUserEnabled(Long userId, Long currentAdminId) {
        if (userId.equals(currentAdminId)) {
            throw new BadRequestException("You cannot disable your own administrator account.");
        }
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        user.setEnabled(!Boolean.TRUE.equals(user.getEnabled()));
        return toDto(userRepository.save(user));
    }

    @Transactional
    public UserDto updateUserRole(Long userId, UpdateUserRoleRequest request, Long currentAdminId) {
        if (userId.equals(currentAdminId) && request.getRole() != Role.ADMIN) {
            throw new BadRequestException("You cannot downgrade your own administrator role.");
        }
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        user.setRole(request.getRole());

        if (request.getDepartmentId() != null) {
            Department dept = departmentRepository.findById(request.getDepartmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Department not found."));
            user.setDepartment(dept);
        } else {
            user.setDepartment(null);
        }

        return toDto(userRepository.save(user));
    }

    @Transactional
    public void deleteUser(Long userId, Long currentAdminId) {
        if (userId.equals(currentAdminId)) {
            throw new BadRequestException("You cannot delete your own administrator account.");
        }
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));

        long linkedReports = reportRepository.countByReporterIdOrAssignedStaffId(userId, userId);
        long linkedHistory = reportHistoryRepository.countByUpdatedById(userId);
        long linkedAnnouncements = announcementRepository.countByCreatedById(userId);

        if (linkedReports > 0 || linkedHistory > 0 || linkedAnnouncements > 0) {
            throw new BadRequestException(
                    "Cannot delete user with existing reports, investigation history, or announcements. Disable the account instead.");
        }

        userRepository.delete(user);
    }

    public UserDto toDto(User user) {
        UserDto dto = new UserDto();
        dto.setId(user.getId());
        dto.setFullName(user.getFullName());
        dto.setEmail(user.getEmail());
        dto.setRole(user.getRole());
        dto.setCourse(user.getCourse());
        if (user.getDepartment() != null) {
            dto.setDepartmentId(user.getDepartment().getId());
            dto.setDepartmentName(user.getDepartment().getName());
        }
        dto.setEnabled(user.getEnabled());
        dto.setCreatedAt(user.getCreatedAt());
        return dto;
    }
}
