package com.campus.safety.controller;

import com.campus.safety.dto.AssignReportRequest;
import com.campus.safety.dto.DashboardStatsDto;
import com.campus.safety.dto.ReportResponse;
import com.campus.safety.dto.UpdateReportStatusRequest;
import com.campus.safety.entity.IncidentCategory;
import com.campus.safety.entity.ReportStatus;
import com.campus.safety.entity.User;
import com.campus.safety.exception.ResourceNotFoundException;
import com.campus.safety.repository.UserRepository;
import com.campus.safety.service.ReportService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/staff")
@PreAuthorize("hasRole('STAFF')")
public class StaffReportController {

    private final ReportService reportService;
    private final UserRepository userRepository;

    public StaffReportController(ReportService reportService, UserRepository userRepository) {
        this.reportService = reportService;
        this.userRepository = userRepository;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<DashboardStatsDto> getDashboard() {
        return ResponseEntity.ok(reportService.getStaffDashboardStats());
    }

    @GetMapping("/reports")
    public ResponseEntity<List<ReportResponse>> getAllReports(
            @RequestParam(required = false) IncidentCategory category,
            @RequestParam(required = false) ReportStatus status,
            @RequestParam(required = false) String search) {
        return ResponseEntity.ok(reportService.getAllReports(category, status, null, null, search));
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
        Long staffId = resolveUserId(authentication);
        return ResponseEntity.ok(reportService.updateReportStatus(id, request, staffId));
    }

    @PatchMapping("/reports/{id}/assign-department")
    public ResponseEntity<ReportResponse> assignDepartment(
            @PathVariable Long id,
            @RequestBody AssignReportRequest request,
            Authentication authentication) {
        Long staffId = resolveUserId(authentication);
        return ResponseEntity.ok(reportService.assignReport(id, request, staffId, false));
    }

    private Long resolveUserId(Authentication authentication) {
        User user = userRepository.findByEmailIgnoreCase(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Authenticated staff user not found."));
        return user.getId();
    }
}
