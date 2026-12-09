package com.farmguard.api;

import java.math.BigDecimal;

public record AssessmentInputSummary(
        String locationName,
        BigDecimal latitude,
        BigDecimal longitude,
        String crop,
        String growthStage,
        BigDecimal rainfallMm,
        BigDecimal elevationMeters,
        DrainageCondition drainageCondition
) {
}
