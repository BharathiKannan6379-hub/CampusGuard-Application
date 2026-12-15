package com.campus.safety.service;

import com.campus.safety.dto.*;
import com.campus.safety.entity.*;
import com.campus.safety.exception.BadRequestException;
import com.campus.safety.exception.ForbiddenOperationException;
import com.campus.safety.exception.ResourceNotFoundException;
import com.campus.safety.repository.*;
import com.campus.safety.util.FileStorageUtil;
import com.campus.safety.util.ReportIdGenerator;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class ReportService {

    private final ReportRepository reportRepository;
    private final ReportHistoryRepository reportHistoryRepository;
    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final ReportIdGenerator reportIdGenerator;
    private final FileStorageUtil fileStorageUtil;
    private final NotificationService notificationService;

    public ReportService(
            ReportRepository reportRepository,
            ReportHistoryRepository reportHistoryRepository,
            UserRepository userRepository,
            DepartmentRepository departmentRepository,
            ReportIdGenerator reportIdGenerator,
            FileStorageUtil fileStorageUtil,
            NotificationService notificationService) {
        this.reportRepository = reportRepository;
        this.reportHistoryRepository = reportHistoryRepository;
        this.userRepository = userRepository;
        this.departmentRepository = departmentRepository;
        this.reportIdGenerator = reportIdGenerator;
        this.fileStorageUtil = fileStorageUtil;
        this.notificationService = notificationService;
    }

    @Transactional
    public ReportResponse createReport(ReportRequest request, MultipartFile evidence, Long studentId) {
        if (request.getIncidentDate().isAfter(LocalDate.now())) {
            throw new BadRequestException("Incident date cannot be in the future.");
        }

        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student account not found."));

        Report report = new Report();
        report.setReportCode(reportIdGenerator.generateUniqueCode());
        report.setTitle(request.getTitle().trim());
        report.setCategory(request.getCategory());
        report.setIncidentDate(request.getIncidentDate());
        report.setIncidentTime(request.getIncidentTime());
        report.setLocation(request.getLocation().trim());
        report.setDescription(request.getDescription().trim());
        report.setIsAnonymous(Boolean.TRUE.equals(request.getIsAnonymous()));
        report.setStatus(ReportStatus.SUBMITTED);
        report.setReporter(student);

        if (evidence != null && !evidence.isEmpty()) {
            FileStorageUtil.StoredFileResult stored = fileStorageUtil.storeEvidenceImage(evidence);
            report.setEvidenceFileName(stored.originalFileName());
            report.setEvidenceFilePath(stored.publicUrlPath());
            report.setEvidenceContentType(stored.contentType());
            report.setEvidenceFileSize(stored.fileSize());
        }

        Report saved = reportRepository.save(report);

        ReportHistory initialHistory = new ReportHistory();
        initialHistory.setReport(saved);
        initialHistory.setPreviousStatus(null);
        initialHistory.setNewStatus(ReportStatus.SUBMITTED);
        initialHistory.setUpdatedBy(student);
        initialHistory.setRemarks("Incident report submitted.");
        reportHistoryRepository.save(initialHistory);

        notificationService.notifyUser(
                student,
                "Report Submitted: " + saved.getReportCode(),
                "Your incident report \"" + saved.getTitle() + "\" has been submitted successfully.",
                NotificationType.REPORT_SUBMITTED,
                saved.getId()
        );

        notificationService.notifyRoles(
                List.of(Role.STAFF, Role.ADMIN),
                "New Incident Reported: " + saved.getReportCode(),
                "Category: " + saved.getCategory() + " at " + saved.getLocation(),
                NotificationType.NEW_INCIDENT,
                saved.getId()
        );

        return toResponse(saved, false);
    }

    public List<ReportResponse> getStudentReports(
            Long studentId, IncidentCategory category, ReportStatus status, String search) {
        return reportRepository.searchReports(studentId, category, status, null, null, search).stream()
                .map(r -> toResponse(r, false))
                .toList();
    }

    public ReportResponse getStudentReportById(Long reportId, Long studentId) {
        Report report = reportRepository.findById(reportId)
                .orElseThrow(() -> new ResourceNotFoundException("Report not found."));
        if (!report.getReporter().getId().equals(studentId)) {
            throw new ForbiddenOperationException("You can only view your own incident reports.");
        }
        return toResponse(report, false);
    }

    public List<ReportResponse> getAllReports(
            IncidentCategory category, ReportStatus status, LocalDate fromDate, LocalDate toDate, String search) {
        return reportRepository.searchReports(null, category, status, fromDate, toDate, search).stream()
                .map(r -> toResponse(r, true))
                .toList();
    }

    public ReportResponse getReportByIdForStaffOrAdmin(Long reportId) {
        Report report = reportRepository.findById(reportId)
                .orElseThrow(() -> new ResourceNotFoundException("Report not found."));
        return toResponse(report, true);
    }

    @Transactional
    public ReportResponse updateReportStatus(Long reportId, UpdateReportStatusRequest request, Long actorId) {
        Report report = reportRepository.findById(reportId)
                .orElseThrow(() -> new ResourceNotFoundException("Report not found."));
        User actor = userRepository.findById(actorId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));

        ReportStatus currentStatus = report.getStatus();
        ReportStatus nextStatus = request.getStatus();

        if (nextStatus == ReportStatus.SUBMITTED) {
            throw new BadRequestException("Cannot revert report status back to SUBMITTED.");
        }
        if (currentStatus == ReportStatus.RESOLVED || currentStatus == ReportStatus.REJECTED) {
            throw new BadRequestException("Closed reports (RESOLVED or REJECTED) cannot be modified.");
        }
        if (nextStatus == ReportStatus.REJECTED &&
                (request.getRejectionReason() == null || request.getRejectionReason().trim().isEmpty())) {
            throw new BadRequestException("A rejection reason is mandatory when rejecting a report.");
        }

        report.setStatus(nextStatus);
        if (nextStatus == ReportStatus.REJECTED) {
            report.setRejectionReason(request.getRejectionReason().trim());
        }

        Report saved = reportRepository.save(report);

        ReportHistory history = new ReportHistory();
        history.setReport(saved);
        history.setPreviousStatus(currentStatus);
        history.setNewStatus(nextStatus);
        history.setUpdatedBy(actor);
        String remarksText = request.getRemarks() != null ? request.getRemarks().trim() : "";
        if (nextStatus == ReportStatus.REJECTED && remarksText.isEmpty()) {
            remarksText = "Rejected: " + request.getRejectionReason().trim();
        }
        history.setRemarks(remarksText);
        reportHistoryRepository.save(history);

        notificationService.notifyUser(
                saved.getReporter(),
                "Report Status Updated: " + saved.getReportCode(),
                "Your report \"" + saved.getTitle() + "\" is now " + nextStatus.name().replace('_', ' ') + ".",
                NotificationType.STATUS_UPDATED,
                saved.getId()
        );

        return toResponse(saved, true);
    }

    @Transactional
    public ReportResponse assignReport(Long reportId, AssignReportRequest request, Long actorId, boolean allowStaffAssignment) {
        Report report = reportRepository.findById(reportId)
                .orElseThrow(() -> new ResourceNotFoundException("Report not found."));

        if (request.getDepartmentId() != null) {
            Department dept = departmentRepository.findById(request.getDepartmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Department not found."));
            report.setAssignedDepartment(dept);
        }

        if (request.getStaffId() != null) {
            if (!allowStaffAssignment) {
                throw new ForbiddenOperationException("Only administrators can assign reports to specific staff members.");
            }
            User staff = userRepository.findById(request.getStaffId())
                    .orElseThrow(() -> new ResourceNotFoundException("Staff member not found."));
            if (staff.getRole() != Role.STAFF && staff.getRole() != Role.ADMIN) {
                throw new BadRequestException("Reports can only be assigned to Staff or Admin users.");
            }
            report.setAssignedStaff(staff);

            notificationService.notifyUser(
                    staff,
                    "Incident Assigned: " + report.getReportCode(),
                    "You have been assigned to investigate \"" + report.getTitle() + "\".",
                    NotificationType.REPORT_ASSIGNED,
                    report.getId()
            );
        }

        Report saved = reportRepository.save(report);
        return toResponse(saved, true);
    }

    public DashboardStatsDto getStudentDashboardStats(Long studentId) {
        DashboardStatsDto stats = new DashboardStatsDto();
        stats.setTotalReports(reportRepository.countByReporterId(studentId));
        stats.setPendingReports(reportRepository.countByReporterIdAndStatus(studentId, ReportStatus.SUBMITTED));
        stats.setUnderInvestigationReports(reportRepository.countByReporterIdAndStatusIn(
                studentId,
                List.of(ReportStatus.UNDER_REVIEW, ReportStatus.INVESTIGATION_IN_PROGRESS, ReportStatus.ACTION_TAKEN)
        ));
        stats.setResolvedReports(reportRepository.countByReporterIdAndStatus(studentId, ReportStatus.RESOLVED));
        stats.setRejectedReports(reportRepository.countByReporterIdAndStatus(studentId, ReportStatus.REJECTED));
        return stats;
    }

    public DashboardStatsDto getStaffDashboardStats() {
        DashboardStatsDto stats = new DashboardStatsDto();
        stats.setTotalReports(reportRepository.count());
        stats.setPendingReports(reportRepository.countByStatus(ReportStatus.SUBMITTED));
        stats.setUnderInvestigationReports(reportRepository.countByStatusIn(
                List.of(ReportStatus.UNDER_REVIEW, ReportStatus.INVESTIGATION_IN_PROGRESS, ReportStatus.ACTION_TAKEN)
        ));
        stats.setResolvedReports(reportRepository.countByStatus(ReportStatus.RESOLVED));
        stats.setRejectedReports(reportRepository.countByStatus(ReportStatus.REJECTED));
        return stats;
    }

    public DashboardStatsDto getAdminDashboardStats(
            IncidentCategory category, ReportStatus status, LocalDate fromDate, LocalDate toDate) {
        List<Report> reports = reportRepository.searchReports(null, category, status, fromDate, toDate, null);

        DashboardStatsDto stats = new DashboardStatsDto();
        stats.setTotalStudents(userRepository.countByRole(Role.STUDENT));
        stats.setTotalStaff(userRepository.countByRole(Role.STAFF));
        stats.setTotalReports(reports.size());
        stats.setPendingReports(reports.stream().filter(r -> r.getStatus() == ReportStatus.SUBMITTED).count());
        stats.setUnderInvestigationReports(reports.stream().filter(r ->
                r.getStatus() == ReportStatus.UNDER_REVIEW
                        || r.getStatus() == ReportStatus.INVESTIGATION_IN_PROGRESS
                        || r.getStatus() == ReportStatus.ACTION_TAKEN).count());
        stats.setResolvedReports(reports.stream().filter(r -> r.getStatus() == ReportStatus.RESOLVED).count());
        stats.setRejectedReports(reports.stream().filter(r -> r.getStatus() == ReportStatus.REJECTED).count());

        Map<String, Long> byCategory = new LinkedHashMap<>();
        for (IncidentCategory c : IncidentCategory.values()) {
            long count = reports.stream().filter(r -> r.getCategory() == c).count();
            byCategory.put(c.name(), count);
        }
        stats.setReportsByCategory(byCategory);

        Map<String, Long> byStatus = new LinkedHashMap<>();
        for (ReportStatus s : ReportStatus.values()) {
            long count = reports.stream().filter(r -> r.getStatus() == s).count();
            byStatus.put(s.name(), count);
        }
        stats.setReportsByStatus(byStatus);

        Map<String, Long> monthly = new LinkedHashMap<>();
        DateTimeFormatter monthFmt = DateTimeFormatter.ofPattern("yyyy-MM");
        reports.stream()
                .sorted((a, b) -> a.getIncidentDate().compareTo(b.getIncidentDate()))
                .forEach(r -> {
                    String key = r.getIncidentDate().format(monthFmt);
                    monthly.put(key, monthly.getOrDefault(key, 0L) + 1L);
                });
        stats.setMonthlyIncidents(monthly);

        return stats;
    }

    public String exportReportsCsv(
            IncidentCategory category, ReportStatus status, LocalDate fromDate, LocalDate toDate, String search) {
        List<Report> reports = reportRepository.searchReports(null, category, status, fromDate, toDate, search);
        StringBuilder sb = new StringBuilder();
        sb.append("Report Code,Title,Category,Incident Date,Incident Time,Location,Status,Anonymous,Reporter,Department,Assigned Staff,Created At\n");
        for (Report r : reports) {
            String reporterDisplay = Boolean.TRUE.equals(r.getIsAnonymous())
                    ? "Anonymous Student"
                    : r.getReporter().getFullName();
            String deptName = r.getAssignedDepartment() != null ? r.getAssignedDepartment().getName() : "Unassigned";
            String staffName = r.getAssignedStaff() != null ? r.getAssignedStaff().getFullName() : "Unassigned";
            sb.append(csvEscape(r.getReportCode())).append(',')
                    .append(csvEscape(r.getTitle())).append(',')
                    .append(csvEscape(r.getCategory().name())).append(',')
                    .append(r.getIncidentDate()).append(',')
                    .append(r.getIncidentTime()).append(',')
                    .append(csvEscape(r.getLocation())).append(',')
                    .append(csvEscape(r.getStatus().name())).append(',')
                    .append(Boolean.TRUE.equals(r.getIsAnonymous()) ? "Yes" : "No").append(',')
                    .append(csvEscape(reporterDisplay)).append(',')
                    .append(csvEscape(deptName)).append(',')
                    .append(csvEscape(staffName)).append(',')
                    .append(r.getCreatedAt())
                    .append('\n');
        }
        return sb.toString();
    }

    private String csvEscape(String value) {
        if (value == null) return "";
        String escaped = value.replace("\"", "\"\"");
        return "\"" + escaped + "\"";
    }

    private ReportResponse toResponse(Report report, boolean maskAnonymousIdentity) {
        ReportResponse dto = new ReportResponse();
        dto.setId(report.getId());
        dto.setReportCode(report.getReportCode());
        dto.setTitle(report.getTitle());
        dto.setCategory(report.getCategory());
        dto.setIncidentDate(report.getIncidentDate());
        dto.setIncidentTime(report.getIncidentTime());
        dto.setLocation(report.getLocation());
        dto.setDescription(report.getDescription());
        dto.setIsAnonymous(report.getIsAnonymous());
        dto.setEvidenceFileName(report.getEvidenceFileName());
        dto.setEvidenceFileUrl(report.getEvidenceFilePath());
        dto.setEvidenceContentType(report.getEvidenceContentType());
        dto.setEvidenceFileSize(report.getEvidenceFileSize());
        dto.setStatus(report.getStatus());
        dto.setRejectionReason(report.getRejectionReason());

        if (maskAnonymousIdentity && Boolean.TRUE.equals(report.getIsAnonymous())) {
            dto.setReporterId(null);
            dto.setReporterName("Anonymous Student");
            dto.setReporterEmail(null);
            dto.setReporterCourse(null);
        } else {
            dto.setReporterId(report.getReporter().getId());
            dto.setReporterName(report.getReporter().getFullName());
            dto.setReporterEmail(report.getReporter().getEmail());
            dto.setReporterCourse(report.getReporter().getCourse());
        }

        if (report.getAssignedStaff() != null) {
            dto.setAssignedStaffId(report.getAssignedStaff().getId());
            dto.setAssignedStaffName(report.getAssignedStaff().getFullName());
        }
        if (report.getAssignedDepartment() != null) {
            dto.setAssignedDepartmentId(report.getAssignedDepartment().getId());
            dto.setAssignedDepartmentName(report.getAssignedDepartment().getName());
        }
        dto.setCreatedAt(report.getCreatedAt());
        dto.setUpdatedAt(report.getUpdatedAt());

        List<ReportHistoryDto> historyDtos = reportHistoryRepository.findByReportIdOrderByUpdatedAtAsc(report.getId())
                .stream()
                .map(h -> {
                    ReportHistoryDto hd = new ReportHistoryDto();
                    hd.setId(h.getId());
                    hd.setPreviousStatus(h.getPreviousStatus());
                    hd.setNewStatus(h.getNewStatus());
                    if (maskAnonymousIdentity && Boolean.TRUE.equals(report.getIsAnonymous())
                            && h.getUpdatedBy().getId().equals(report.getReporter().getId())) {
                        hd.setUpdatedByName("Anonymous Student");
                    } else {
                        hd.setUpdatedByName(h.getUpdatedBy().getFullName());
                    }
                    hd.setUpdatedByRole(h.getUpdatedBy().getRole().name());
                    hd.setRemarks(h.getRemarks());
                    hd.setUpdatedAt(h.getUpdatedAt());
                    return hd;
                })
                .toList();
        dto.setHistory(historyDtos);
        return dto;
    }
}
