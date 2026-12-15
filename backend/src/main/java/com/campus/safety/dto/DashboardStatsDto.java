package com.campus.safety.dto;

import java.util.Map;

public class DashboardStatsDto {
    private long totalReports;
    private long pendingReports;
    private long underInvestigationReports;
    private long resolvedReports;
    private long rejectedReports;
    private long totalStudents;
    private long totalStaff;
    private Map<String, Long> reportsByCategory;
    private Map<String, Long> reportsByStatus;
    private Map<String, Long> monthlyIncidents;

    public long getTotalReports() { return totalReports; }
    public void setTotalReports(long totalReports) { this.totalReports = totalReports; }

    public long getPendingReports() { return pendingReports; }
    public void setPendingReports(long pendingReports) { this.pendingReports = pendingReports; }

    public long getUnderInvestigationReports() { return underInvestigationReports; }
    public void setUnderInvestigationReports(long underInvestigationReports) { this.underInvestigationReports = underInvestigationReports; }

    public long getResolvedReports() { return resolvedReports; }
    public void setResolvedReports(long resolvedReports) { this.resolvedReports = resolvedReports; }

    public long getRejectedReports() { return rejectedReports; }
    public void setRejectedReports(long rejectedReports) { this.rejectedReports = rejectedReports; }

    public long getTotalStudents() { return totalStudents; }
    public void setTotalStudents(long totalStudents) { this.totalStudents = totalStudents; }

    public long getTotalStaff() { return totalStaff; }
    public void setTotalStaff(long totalStaff) { this.totalStaff = totalStaff; }

    public Map<String, Long> getReportsByCategory() { return reportsByCategory; }
    public void setReportsByCategory(Map<String, Long> reportsByCategory) { this.reportsByCategory = reportsByCategory; }

    public Map<String, Long> getReportsByStatus() { return reportsByStatus; }
    public void setReportsByStatus(Map<String, Long> reportsByStatus) { this.reportsByStatus = reportsByStatus; }

    public Map<String, Long> getMonthlyIncidents() { return monthlyIncidents; }
    public void setMonthlyIncidents(Map<String, Long> monthlyIncidents) { this.monthlyIncidents = monthlyIncidents; }
}
