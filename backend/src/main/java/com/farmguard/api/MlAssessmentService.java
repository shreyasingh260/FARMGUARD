package com.farmguard.api;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.node.ObjectNode;

@Service
public class MlAssessmentService {
    private static final Logger LOGGER = LoggerFactory.getLogger(MlAssessmentService.class);
    private static final String DATA_LABEL = "DEMONSTRATION INPUTS \u2014 NOT LIVE DATA";

    private final DemoAssessmentService demoService;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;
    private final String serviceUrl;
    private final boolean enabled;
    private final int timeoutSeconds;

    public MlAssessmentService(
            DemoAssessmentService demoService,
            ObjectMapper objectMapper,
            @Value("${farmguard.ml.service-url:http://localhost:8100}") String serviceUrl,
            @Value("${farmguard.ml.enabled:true}") boolean enabled,
            @Value("${farmguard.ml.timeout-seconds:3}") int timeoutSeconds
    ) {
        this.demoService = demoService;
        this.objectMapper = objectMapper;
        this.serviceUrl = serviceUrl;
        this.enabled = enabled;
        this.timeoutSeconds = timeoutSeconds;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(2))
                .build();
    }

    public AssessmentResponse assess(AssessmentRequest request) {
        if (!enabled) {
            return demoService.assess(request);
        }

        try {
            return callMlService(request);
        } catch (Exception exception) {
            LOGGER.info("ML inference service at {} is unavailable ({}); using local rule fallback.",
                    serviceUrl, exception.getMessage());
            AssessmentResponse fallback = demoService.assess(request);
            return new AssessmentResponse(
                    fallback.category(),
                    fallback.inputSummary(),
                    fallback.rulesTriggered(),
                    fallback.explanation() + " (ML service offline; rule-based fallback applied.)",
                    fallback.timestamp(),
                    fallback.dataLabel(),
                    "LOCAL_RULE_FALLBACK",
                    null,
                    null
            );
        }
    }

    private AssessmentResponse callMlService(AssessmentRequest request) throws IOException, InterruptedException {
        ObjectNode payload = objectMapper.createObjectNode()
                .put("rainfall_mm", request.rainfallMm().doubleValue())
                .put("elevation_meters", request.elevationMeters().doubleValue())
                .put("drainage_condition", request.drainageCondition().name())
                .put("location_name", request.locationName());

        HttpRequest httpRequest = HttpRequest.newBuilder(URI.create(serviceUrl + "/predict"))
                .timeout(Duration.ofSeconds(timeoutSeconds))
                .header("Content-Type", "application/json")
                .header("Accept", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(payload)))
                .build();

        HttpResponse<String> response = httpClient.send(httpRequest, HttpResponse.BodyHandlers.ofString());
        if (response.statusCode() != 200) {
            throw new IllegalStateException("ML service returned HTTP " + response.statusCode());
        }

        JsonNode root = objectMapper.readTree(response.body());
        RiskCategory category = RiskCategory.from(root.path("category").asText("Moderate"));
        double confidence = root.path("confidence").asDouble(0.80);
        String modelSource = root.path("model_source").asText("ML_SERVICE · DemoRuleClassifier");
        boolean demoMode = root.path("demo_mode").asBoolean(true);

        Map<String, Double> probabilities = new HashMap<>();
        JsonNode probNode = root.path("probabilities");
        if (probNode.isObject()) {
            probNode.properties().forEach(entry -> probabilities.put(entry.getKey(), entry.getValue().asDouble()));
        }

        List<String> rulesTriggered = new ArrayList<>();
        rulesTriggered.add("ML inference evaluated: rainfall=" + request.rainfallMm() + " mm, elevation="
                + request.elevationMeters() + " m, drainage=" + request.drainageCondition().name());
        rulesTriggered.add("Model classification: " + category.displayName()
                + " (confidence: " + (int) Math.round(confidence * 100) + "%)");
        if (demoMode) {
            rulesTriggered.add("Operational mode: DEMO MODE \u2014 scikit-learn rule classifier");
        } else {
            rulesTriggered.add("Operational mode: TRAINED ML INFERENCE \u2014 " + modelSource);
        }

        String explanation = "The FarmGuard ML inference service (" + modelSource + ") categorized this input as "
                + category.displayName() + " with " + (int) Math.round(confidence * 100) + "% confidence.";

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
                DATA_LABEL,
                modelSource,
                confidence,
                probabilities
        );
    }

    public Map<String, Object> checkStatus() {
        Map<String, Object> status = new HashMap<>();
        status.put("serviceUrl", serviceUrl);
        status.put("enabled", enabled);

        if (!enabled) {
            status.put("status", "DISABLED");
            return status;
        }

        try {
            HttpRequest request = HttpRequest.newBuilder(URI.create(serviceUrl + "/health"))
                    .timeout(Duration.ofSeconds(2))
                    .GET()
                    .build();
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() == 200) {
                JsonNode root = objectMapper.readTree(response.body());
                status.put("status", "UP");
                status.put("modelLoaded", root.path("model_loaded").asBoolean());
                status.put("demoMode", root.path("demo_mode").asBoolean());
                status.put("modelSource", root.path("model_source").asText());
                status.put("schemaVersion", root.path("feature_schema_version").asText());
            } else {
                status.put("status", "DEGRADED");
                status.put("httpCode", response.statusCode());
            }
        } catch (Exception e) {
            status.put("status", "DOWN");
            status.put("error", e.getMessage());
        }

        return status;
    }
}
