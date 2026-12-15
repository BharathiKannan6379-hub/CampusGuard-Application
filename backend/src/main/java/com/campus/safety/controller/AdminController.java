package com.campus.safety.controller;

import com.campus.safety.dto.*;
import com.campus.safety.entity.IncidentCategory;
import com.campus.safety.entity.ReportStatus;
import com.campus.safety.entity.Role;
import com.campus.safety.entity.User;
import com.campus.safety.exception.ResourceNotFoundException;
import com.campus.safety.repository.UserRepository;
import com.campus.safety.service.ReportService;
import com.campus.safety.service.UserService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final ReportService reportService;
    private final UserService userService;
    private final UserRepository userRepository;

    public AdminController(ReportService reportService, UserService userService, UserRepository userRepository) {
        this.reportService = reportService;
        this.userService = userService;
        this.userRepository = userRepository;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<DashboardStatsDto> getDashboard(
            @RequestParam(required = false) IncidentCategory category,
            @RequestParam(required = false) ReportStatus status,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate) {
        return ResponseEntity.ok(reportService.getAdminDashboardStats(category, status, fromDate, toDate));
    }

    // ---- User Management ----

    @GetMapping("/users")
    public ResponseEntity<List<UserDto>> getAllUsers(
            @RequestParam(required = false) Role role,
            @RequestParam(required = false) String search) {
        return ResponseEntity.ok(userService.getAllUsers(role, search));
    }

    @GetMapping("/staff-members")
    public ResponseEntity<List<UserDto>> getStaffMembers() {
        return ResponseEntity.ok(userService.getStaffMembers());
    }

    @PostMapping("/users")
    public ResponseEntity<UserDto> createUser(@Valid @RequestBody CreateUserRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(userService.createUser(request));
    }

    @PatchMapping("/users/{id}/toggle-status")
    public ResponseEntity<UserDto> toggleUserStatus(@PathVariable Long id, Authentication authentication) {
        Long adminId = resolveUserId(authentication);
        return ResponseEntity.ok(userService.toggleUserEnabled(id, adminId));
    }

    @PatchMapping("/users/{id}/role")
    public ResponseEntity<UserDto> updateUserRole(
            @PathVariable Long id,
            @Valid @RequestBody UpdateUserRoleRequest request,
            Authentication authentication) {
        Long adminId = resolveUserId(authentication);
        return ResponseEntity.ok(userService.updateUserRole(id, request, adminId));
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<Map<String, String>> deleteUser(@PathVariable Long id, Authentication authentication) {
        Long adminId = resolveUserId(authentication);
        userService.deleteUser(id, adminId);
        return ResponseEntity.ok(Map.of("message", "User deleted successfully."));
    }

    // ---- Incident Management & Analytics ----

    @GetMapping("/reports")
    public ResponseEntity<List<ReportResponse>> getAllReports(
            @RequestParam(required = false) IncidentCategory category,
            @RequestParam(required = false) ReportStatus status,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate,
            @RequestParam(required = false) String search) {
        return ResponseEntity.ok(reportService.getAllReports(category, status, fromDate, toDate, search));
    }

    @GetMapping("/reports/{id}")
    public ResponseEntity<ReportResponse> getReportDetails(@PathVariable Long id) {
        return ResponseEntity.ok(reportService.getReportByIdForStaffOrAdmin(id));
    }

    @PatchMapping("/reports/{id}/status")
    public ResponseEntity<ReportResponse> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateReportStatusRequest request,
            Authentication authentication) {
        Long adminId = resolveUserId(authentication);
        return ResponseEntity.ok(reportService.updateReportStatus(id, request, adminId));
    }

    @PatchMapping("/reports/{id}/assign")
    public ResponseEntity<ReportResponse> assignReport(
            @PathVariable Long id,
            @RequestBody AssignReportRequest request,
            Authentication authentication) {
        Long adminId = resolveUserId(authentication);
        return ResponseEntity.ok(reportService.assignReport(id, request, adminId, true));
    }

    @GetMapping("/analytics/export")
    public ResponseEntity<byte[]> exportCsv(
            @RequestParam(required = false) IncidentCategory category,
            @RequestParam(required = false) ReportStatus status,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate,
            @RequestParam(required = false) String search) {
        String csv = reportService.exportReportsCsv(category, status, fromDate, toDate, search);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=campus-safety-reports.csv")
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(csv.getBytes());
    }

    private Long resolveUserId(Authentication authentication) {
        User user = userRepository.findByEmailIgnoreCase(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Authenticated admin user not found."));
        return user.getId();
    }
}
