package com.farmguard.api;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class AssessmentControllerTest {
    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private AssessmentHistoryRepository historyRepository;

    @Test
    void validAssessmentReturnsStructuredDemonstrationResult() throws Exception {
        mockMvc.perform(post("/api/assess")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(request("60", "15", "AVERAGE")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.category").value("Moderate"))
                .andExpect(jsonPath("$.inputSummary.locationName").value("North Meadow"))
                .andExpect(jsonPath("$.inputSummary.rainfallMm").value(60))
                .andExpect(jsonPath("$.rulesTriggered").isArray())
                .andExpect(jsonPath("$.explanation").isNotEmpty())
                .andExpect(jsonPath("$.timestamp").isNotEmpty())
                .andExpect(jsonPath("$.dataLabel").value("DEMONSTRATION INPUTS — NOT LIVE DATA"));
    }

    @Test
    void previewAssessmentReturnsResultWithoutSavingHistory() throws Exception {
        long historyCount = historyRepository.count();

        mockMvc.perform(post("/api/assess")
                        .queryParam("saveToHistory", "false")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(request("60", "15", "AVERAGE")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.category").value("Moderate"));

        assertThat(historyRepository.count()).isEqualTo(historyCount);
    }

    @Test
    void missingRainfallIsRejectedWithValidationDetails() throws Exception {
        mockMvc.perform(post("/api/assess")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "locationName": "North Meadow",
                                  "latitude": 25.2,
                                  "longitude": 82.1,
                                  "crop": "Rice",
                                  "growthStage": "Vegetative",
                                  "elevationMeters": 42,
                                  "drainageCondition": "AVERAGE"
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Invalid request input."))
                .andExpect(jsonPath("$.details[0]").value(org.hamcrest.Matchers.containsString("rainfallMm")));
    }

    @Test
    void outOfRangeCoordinatesAreRejected() throws Exception {
        mockMvc.perform(post("/api/assess")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(request("20", "100", "GOOD").replace("\"latitude\": 25.2", "\"latitude\": 91")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.details[0]").value(org.hamcrest.Matchers.containsString("latitude")));
    }

    @Test
    void lowCategoryIsReturnedForLowRainfallAndGoodDrainage() throws Exception {
        assess("20", "100", "GOOD", "Low");
    }

    @Test
    void moderateCategoryIsReturnedWhenTwoDemoRulesApply() throws Exception {
        assess("60", "15", "AVERAGE", "Moderate");
    }

    @Test
    void highCategoryIsReturnedWhenAllHighRiskDemoRulesApply() throws Exception {
        assess("100", "15", "POOR", "High");
    }

    private void assess(String rainfall, String elevation, String drainage, String category) throws Exception {
        mockMvc.perform(post("/api/assess")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(request(rainfall, elevation, drainage)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.category").value(category));
    }

    private String request(String rainfall, String elevation, String drainage) {
        return """
                {
                  "locationName": "North Meadow",
                  "latitude": 25.2,
                  "longitude": 82.1,
                  "crop": "Rice",
                  "growthStage": "Vegetative",
                  "rainfallMm": %s,
                  "elevationMeters": %s,
                  "drainageCondition": "%s"
                }
                """.formatted(rainfall, elevation, drainage);
    }
}
