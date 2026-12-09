package com.farmguard.api;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record AdvisoryRequest(
        @NotNull AssessmentResponse assessmentResult,
        @NotBlank @Size(max = 40) @Pattern(regexp = "(?i)Rice|Maize|Wheat|Other") String crop,
        @NotBlank @Size(max = 40) @Pattern(regexp = "(?i)Sowing|Germination|Seedling|Vegetative|Tillering|Flowering|Fruiting|Maturity|Harvest|Other") String growthStage,
        @NotNull AdvisoryLanguage language,
        @Size(max = 500) String question
) {
    public AdvisoryRequest(
            AssessmentResponse assessmentResult,
            String crop,
            String growthStage,
            AdvisoryLanguage language
    ) {
        this(assessmentResult, crop, growthStage, language, null);
    }
}
