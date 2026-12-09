package com.farmguard.api;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record AssessmentRequest(
        @NotBlank String locationName,
        @NotNull @DecimalMin("-90.0") @DecimalMax("90.0") BigDecimal latitude,
        @NotNull @DecimalMin("-180.0") @DecimalMax("180.0") BigDecimal longitude,
        @NotBlank String crop,
        @NotBlank String growthStage,
        @NotNull @DecimalMin("0.0") @DecimalMax("300.0") BigDecimal rainfallMm,
        @NotNull @DecimalMin("-20.0") @DecimalMax("1000.0") BigDecimal elevationMeters,
        @NotNull DrainageCondition drainageCondition
) {
}
