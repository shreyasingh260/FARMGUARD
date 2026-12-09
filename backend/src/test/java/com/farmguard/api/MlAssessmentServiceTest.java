package com.farmguard.api;

import static org.assertj.core.api.Assertions.assertThat;

import java.math.BigDecimal;
import java.util.Map;

import org.junit.jupiter.api.Test;
import tools.jackson.databind.ObjectMapper;

class MlAssessmentServiceTest {
    private final DemoAssessmentService demoService = new DemoAssessmentService();
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Test
    void whenDisabledReturnsDemoAssessment() {
        MlAssessmentService service = new MlAssessmentService(
                demoService,
                objectMapper,
                "http://localhost:8100",
                false,
                1
        );

        AssessmentRequest request = new AssessmentRequest(
                "North Meadow",
                new BigDecimal("25.2"),
                new BigDecimal("82.1"),
                "Rice",
                "Vegetative",
                new BigDecimal("120"),
                new BigDecimal("10"),
                DrainageCondition.POOR
        );

        AssessmentResponse response = service.assess(request);
        assertThat(response.category()).isEqualTo(RiskCategory.HIGH);
        assertThat(response.dataLabel()).contains("DEMONSTRATION");
    }

    @Test
    void whenMlServiceOfflineFallsBackToDemoRulesGracefully() {
        // Points to an unreachable port to simulate offline service
        MlAssessmentService service = new MlAssessmentService(
                demoService,
                objectMapper,
                "http://localhost:65432",
                true,
                1
        );

        AssessmentRequest request = new AssessmentRequest(
                "River Bend",
                new BigDecimal("25.3"),
                new BigDecimal("82.2"),
                "Maize",
                "Flowering",
                new BigDecimal("60"),
                new BigDecimal("10"),
                DrainageCondition.AVERAGE
        );

        AssessmentResponse response = service.assess(request);
        assertThat(response.category()).isEqualTo(RiskCategory.MODERATE);
        assertThat(response.modelSource()).isEqualTo("LOCAL_RULE_FALLBACK");
        assertThat(response.explanation()).contains("ML service offline");
    }

    @Test
    void checkStatusReportsDownWhenServiceUnreachable() {
        MlAssessmentService service = new MlAssessmentService(
                demoService,
                objectMapper,
                "http://localhost:65432",
                true,
                1
        );

        Map<String, Object> status = service.checkStatus();
        assertThat(status.get("status")).isEqualTo("DOWN");
        assertThat(status.get("serviceUrl")).isEqualTo("http://localhost:65432");
    }

    @Test
    void checkStatusReportsDisabledWhenConfiguredOff() {
        MlAssessmentService service = new MlAssessmentService(
                demoService,
                objectMapper,
                "http://localhost:8100",
                false,
                1
        );

        Map<String, Object> status = service.checkStatus();
        assertThat(status.get("status")).isEqualTo("DISABLED");
    }
}
