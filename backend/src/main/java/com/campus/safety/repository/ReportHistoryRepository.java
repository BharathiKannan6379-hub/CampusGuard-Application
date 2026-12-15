package com.campus.safety.repository;

import com.campus.safety.entity.ReportHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReportHistoryRepository extends JpaRepository<ReportHistory, Long> {
    List<ReportHistory> findByReportIdOrderByUpdatedAtAsc(Long reportId);
    long countByUpdatedById(Long updatedById);
}
