package com.campus.safety.controller;

import com.campus.safety.dto.DashboardStatsDto;
import com.campus.safety.dto.ReportRequest;
import com.campus.safety.dto.ReportResponse;
import com.campus.safety.entity.IncidentCategory;
import com.campus.safety.entity.ReportStatus;
import com.campus.safety.entity.User;
import com.campus.safety.exception.ResourceNotFoundException;
import com.campus.safety.repository.UserRepository;
import com.campus.safety.service.ReportService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/student")
@PreAuthorize("hasRole('STUDENT')")
public class StudentReportController {

    private final ReportService reportService;
    private final UserRepository userRepository;

    public StudentReportController(ReportService reportService, UserRepository userRepository) {
        this.reportService = reportService;
        this.userRepository = userRepository;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<DashboardStatsDto> getDashboard(Authentication authentication) {
        Long studentId = resolveUserId(authentication);
        return ResponseEntity.ok(reportService.getStudentDashboardStats(studentId));
    }

    @PostMapping(value = "/reports", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ReportResponse> submitReport(
            @Valid @RequestPart("report") ReportRequest request,
            @RequestPart(value = "evidence", required = false) MultipartFile evidence,
            Authentication authentication) {
        Long studentId = resolveUserId(authentication);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(reportService.createReport(request, evidence, studentId));
    }

    @GetMapping("/reports")
    public ResponseEntity<List<ReportResponse>> getMyReports(
            @RequestParam(required = false) IncidentCategory category,
            @RequestParam(required = false) ReportStatus status,
            @RequestParam(required = false) String search,
            Authentication authentication) {
        Long studentId = resolveUserId(authentication);
        return ResponseEntity.ok(reportService.getStudentReports(studentId, category, status, search));
    }

    @GetMapping("/reports/{id}")
    public ResponseEntity<ReportResponse> getMyReportDetails(
            @PathVariable Long id,
            Authentication authentication) {
        Long studentId = resolveUserId(authentication);
        return ResponseEntity.ok(reportService.getStudentReportById(id, studentId));
    }

    private Long resolveUserId(Authentication authentication) {
        User user = userRepository.findByEmailIgnoreCase(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Authenticated student not found."));
        return user.getId();
    }
}
