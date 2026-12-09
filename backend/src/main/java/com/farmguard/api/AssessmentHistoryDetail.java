package com.farmguard.api;

import java.util.UUID;

public record AssessmentHistoryDetail(
        UUID id,
        String ruleVersion,
        String demoDataStatus,
        AssessmentResponse assessment
) {
    public static AssessmentHistoryDetail from(AssessmentHistoryEntity entity) {
        AssessmentInputSummary inputs = new AssessmentInputSummary(
                entity.getLocationName(), entity.getLatitude(), entity.getLongitude(),
                entity.getCrop(), entity.getGrowthStage(), entity.getRainfallMm(),
                entity.getElevationMeters(), entity.getDrainageCondition());
        AssessmentResponse assessment = new AssessmentResponse(
                entity.getCategory(), inputs, entity.getRulesTriggered(), entity.getExplanation(),
                entity.getAssessedAt(), entity.getDemoDataStatus());
        return new AssessmentHistoryDetail(entity.getId(), entity.getRuleVersion(), entity.getDemoDataStatus(), assessment);
    }
}
