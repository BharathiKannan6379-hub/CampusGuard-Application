package com.campus.safety.util;

import com.campus.safety.repository.ReportRepository;
import org.springframework.stereotype.Component;

import java.security.SecureRandom;
import java.time.Year;

@Component
public class ReportIdGenerator {

    private static final SecureRandom RANDOM = new SecureRandom();
    private final ReportRepository reportRepository;

    public ReportIdGenerator(ReportRepository reportRepository) {
        this.reportRepository = reportRepository;
    }

    public String generateUniqueCode() {
        int currentYear = Year.now().getValue();
        for (int attempt = 0; attempt < 20; attempt++) {
            int number = 1000 + RANDOM.nextInt(9000);
            String code = String.format("CPS-%d-%d", currentYear, number);
            if (!reportRepository.existsByReportCode(code)) {
                return code;
            }
        }
        return String.format("CPS-%d-%d", currentYear, System.currentTimeMillis() % 100000);
    }
}
