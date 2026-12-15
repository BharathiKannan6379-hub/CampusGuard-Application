package com.campus.safety.repository;

import com.campus.safety.entity.IncidentCategory;
import com.campus.safety.entity.Report;
import com.campus.safety.entity.ReportStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface ReportRepository extends JpaRepository<Report, Long> {

    Optional<Report> findByReportCode(String reportCode);
    boolean existsByReportCode(String reportCode);

    List<Report> findByReporterIdOrderByCreatedAtDesc(Long reporterId);
    List<Report> findAllByOrderByCreatedAtDesc();

    long countByReporterId(Long reporterId);
    long countByReporterIdAndStatus(Long reporterId, ReportStatus status);
    long countByReporterIdAndStatusIn(Long reporterId, List<ReportStatus> statuses);

    long countByStatus(ReportStatus status);
    long countByStatusIn(List<ReportStatus> statuses);

    long countByReporterIdOrAssignedStaffId(Long reporterId, Long assignedStaffId);

    @Query("""
           SELECT r FROM Report r
           WHERE (:reporterId IS NULL OR r.reporter.id = :reporterId)
             AND (:category IS NULL OR r.category = :category)
             AND (:status IS NULL OR r.status = :status)
             AND (:fromDate IS NULL OR r.incidentDate >= :fromDate)
             AND (:toDate IS NULL OR r.incidentDate <= :toDate)
             AND (:search IS NULL OR :search = '' OR
                  LOWER(r.title) LIKE LOWER(CONCAT('%', :search, '%')) OR
                  LOWER(r.reportCode) LIKE LOWER(CONCAT('%', :search, '%')) OR
                  LOWER(r.location) LIKE LOWER(CONCAT('%', :search, '%')))
           ORDER BY r.createdAt DESC
           """)
    List<Report> searchReports(
            @Param("reporterId") Long reporterId,
            @Param("category") IncidentCategory category,
            @Param("status") ReportStatus status,
            @Param("fromDate") LocalDate fromDate,
            @Param("toDate") LocalDate toDate,
            @Param("search") String search
    );
}
