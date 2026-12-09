package com.farmguard.api;

import java.time.Instant;
import java.util.List;
import java.util.Map;

public record AssessmentResponse(
        RiskCategory category,
        AssessmentInputSummary inputSummary,
        List<String> rulesTriggered,
        String explanation,
        Instant timestamp,
        String dataLabel,
        String modelSource,
        Double confidence,
        Map<String, Double> probabilities
) {
    public AssessmentResponse(
            RiskCategory category,
            AssessmentInputSummary inputSummary,
            List<String> rulesTriggered,
            String explanation,
            Instant timestamp,
            String dataLabel
    ) {
        this(category, inputSummary, rulesTriggered, explanation, timestamp, dataLabel, "DEMO_RULES", null, null);
    }
}
