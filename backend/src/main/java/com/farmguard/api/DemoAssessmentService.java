package com.farmguard.api;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;

@Service
public class DemoAssessmentService {
    private static final String DATA_LABEL = "DEMONSTRATION INPUTS \u2014 NOT LIVE DATA";

    /*
     * Demonstration-only rules: rainfall >=100 mm adds 2 points, >=50 mm adds 1;
     * elevation <=15 m adds 1; poor drainage adds 1 and good drainage subtracts 1.
     * A tally >=4 is High, >=2 is Moderate, otherwise Low. These arbitrary thresholds
     * are for exercising the prototype only; they are not calibrated or validated.
     */
    public AssessmentResponse assess(AssessmentRequest request) {
        int points = 0;
        List<String> rulesTriggered = new ArrayList<>();

        if (request.rainfallMm().compareTo(new java.math.BigDecimal("100")) >= 0) {
            points += 2;
            rulesTriggered.add("Hypothetical rainfall input is at least 100 mm (+2 demo points).");
        } else if (request.rainfallMm().compareTo(new java.math.BigDecimal("50")) >= 0) {
            points += 1;
            rulesTriggered.add("Hypothetical rainfall input is 50–99 mm (+1 demo point).");
        } else {
            rulesTriggered.add("Hypothetical rainfall input is below 50 mm (no rainfall demo points).");
        }

        if (request.elevationMeters().compareTo(new java.math.BigDecimal("15")) <= 0) {
            points += 1;
            rulesTriggered.add("Terrain elevation proxy is 15 m or lower (+1 demo point).");
        } else {
            rulesTriggered.add("Terrain elevation proxy is above 15 m (no low-elevation demo point).");
        }

        switch (request.drainageCondition()) {
            case POOR -> {
                points += 1;
                rulesTriggered.add("Selected drainage condition is poor (+1 demo point).");
            }
            case AVERAGE -> rulesTriggered.add("Selected drainage condition is average (no drainage demo points).");
            case GOOD -> {
                points -= 1;
                rulesTriggered.add("Selected drainage condition is good (-1 demo point).");
            }
        }

        RiskCategory category = points >= 4 ? RiskCategory.HIGH
                : points >= 2 ? RiskCategory.MODERATE
                : RiskCategory.LOW;
        String explanation = "The deterministic demonstration rules placed this input in the "
                + category.displayName()
                + " category. The internal rule tally is not a probability, flood depth, or validated forecast.";

        AssessmentInputSummary inputSummary = new AssessmentInputSummary(
                request.locationName(),
                request.latitude(),
                request.longitude(),
                request.crop(),
                request.growthStage(),
                request.rainfallMm(),
                request.elevationMeters(),
                request.drainageCondition()
        );

        return new AssessmentResponse(
                category,
                inputSummary,
                List.copyOf(rulesTriggered),
                explanation,
                Instant.now().truncatedTo(ChronoUnit.MICROS),
                DATA_LABEL
        );
    }
}
