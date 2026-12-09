package com.farmguard.api;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.node.ObjectNode;

@Component
public class LlmAdvisoryClient {
    private static final Logger LOGGER = LoggerFactory.getLogger(LlmAdvisoryClient.class);

    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;
    private final String apiKey;
    private final String apiUrl;
    private final String provider;
    private final String model;
    private final int timeoutSeconds;

    public LlmAdvisoryClient(
            ObjectMapper objectMapper,
            @Value("${farmguard.advisory.api-key:${OPENAI_API_KEY:}}") String apiKey,
            @Value("${farmguard.advisory.api-url:https://api.openai.com/v1/chat/completions}") String apiUrl,
            @Value("${farmguard.advisory.provider:OpenAI}") String provider,
            @Value("${farmguard.advisory.model:${OPENAI_MODEL:gpt-4o-mini}}") String model,
            @Value("${farmguard.advisory.timeout-seconds:15}") int timeoutSeconds
    ) {
        this.objectMapper = objectMapper;
        this.apiKey = apiKey != null ? apiKey.trim() : "";
        this.apiUrl = apiUrl;
        this.provider = provider;
        this.model = model;
        this.timeoutSeconds = timeoutSeconds;
        this.httpClient = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build();
    }

    public AdvisoryContent generate(String prompt) {
        if (!isConfigured()) {
            throw new IllegalStateException("OpenAI API key is not configured.");
        }

        try {
            ObjectNode requestPayload = objectMapper.createObjectNode()
                    .put("model", model);
            requestPayload.set("response_format", objectMapper.createObjectNode().put("type", "json_object"));
            requestPayload.set("messages", objectMapper.createArrayNode()
                    .add(objectMapper.createObjectNode()
                            .put("role", "system")
                            .put("content", prompt)));
            String requestBody = objectMapper.writeValueAsString(requestPayload);

            HttpRequest request = HttpRequest.newBuilder(URI.create(apiUrl))
                    .timeout(Duration.ofSeconds(timeoutSeconds))
                    .header("Authorization", "Bearer " + apiKey)
                    .header("Content-Type", "application/json")
                    .header("Accept", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                String errorMsg = "OpenAI API returned HTTP " + response.statusCode();
                try {
                    JsonNode errNode = objectMapper.readTree(response.body()).path("error").path("message");
                    if (errNode.isTextual() && !errNode.asText().isBlank()) {
                        errorMsg += ": " + errNode.asText();
                    }
                } catch (Exception ignored) {
                }
                LOGGER.warn("OpenAI API call failed with status {}", response.statusCode());
                throw new IllegalStateException(errorMsg);
            }

            JsonNode content = objectMapper.readTree(response.body())
                    .path("choices").path(0).path("message").path("content");
            if (!content.isTextual() || content.asText().isBlank()) {
                throw new IllegalStateException("OpenAI API response has no message content.");
            }

            String jsonText = content.asText().trim();
            if (jsonText.startsWith("```json")) {
                jsonText = jsonText.substring(7);
            } else if (jsonText.startsWith("```")) {
                jsonText = jsonText.substring(3);
            }
            if (jsonText.endsWith("```")) {
                jsonText = jsonText.substring(0, jsonText.length() - 3);
            }
            jsonText = jsonText.trim();

            return objectMapper.readValue(jsonText, AdvisoryContent.class);
        } catch (IOException exception) {
            throw new IllegalStateException("Could not read OpenAI API response: " + exception.getMessage(), exception);
        } catch (InterruptedException exception) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("OpenAI advisory request was interrupted.", exception);
        }
    }

    public boolean isConfigured() {
        return apiKey != null && !apiKey.isBlank();
    }

    public String provider() {
        if (provider != null && !provider.isBlank() && !provider.equalsIgnoreCase("openai-compatible")) {
            return provider + " (" + model + ")";
        }
        return "OpenAI (" + model + ")";
    }

    public String model() {
        return model;
    }
}
