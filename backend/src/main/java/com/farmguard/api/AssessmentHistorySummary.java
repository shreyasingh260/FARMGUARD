package com.farmguard.api;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record AssessmentHistorySummary(
        UUID id,
        String locationName,
        BigDecimal latitude,
        BigDecimal longitude,
        BigDecimal rainfallMm,
        String crop,
        RiskCategory category,
        Instant assessedAt,
        String ruleVersion,
        String demoDataStatus
) {
    public static AssessmentHistorySummary from(AssessmentHistoryEntity entity) {
        return new AssessmentHistorySummary(
                entity.getId(), entity.getLocationName(), entity.getLatitude(), entity.getLongitude(),
                entity.getRainfallMm(), entity.getCrop(), entity.getCategory(), entity.getAssessedAt(),
                entity.getRuleVersion(), entity.getDemoDataStatus());
    }
}
