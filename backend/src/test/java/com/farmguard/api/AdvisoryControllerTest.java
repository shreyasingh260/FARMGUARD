package com.farmguard.api;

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
class AdvisoryControllerTest {
    @Autowired
    private MockMvc mockMvc;

    @Test
    void missingApiKeyServesStructuredRuleBasedFallback() throws Exception {
        mockMvc.perform(post("/api/advisory")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(validRequest()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.source").value("RULE-BASED FALLBACK"))
                .andExpect(jsonPath("$.advisory.summary").isNotEmpty())
                .andExpect(jsonPath("$.advisory.actions.length()").value(4))
                .andExpect(jsonPath("$.advisory.monitor").isNotEmpty())
                .andExpect(jsonPath("$.advisory.consult").isNotEmpty())
                .andExpect(jsonPath("$.advisory.uncertainty").isNotEmpty())
                .andExpect(jsonPath("$.notice").isNotEmpty());
    }

    @Test
    void unsupportedCropIsRejected() throws Exception {
        String invalid = validRequest().replace("\"crop\": \"Rice\"", "\"crop\": \"Banana\"");
        mockMvc.perform(post("/api/advisory")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(invalid))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Invalid request input."))
                .andExpect(jsonPath("$.details[0]").value(org.hamcrest.Matchers.containsString("crop")));
    }

    @Test
    void unsupportedLanguageIsRejected() throws Exception {
        String invalid = validRequest().replace("\"language\": \"ENGLISH\"", "\"language\": \"FRENCH\"");
        mockMvc.perform(post("/api/advisory")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(invalid))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Invalid request input."))
                .andExpect(jsonPath("$.details[0]").value("Request body contains an invalid value."));
    }

    @Test
    void incompleteAssessmentInputsAreRejected() throws Exception {
        String invalid = validRequest().replace("\"rainfallMm\": 35", "\"rainfallMm\": 301");
        mockMvc.perform(post("/api/advisory")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(invalid))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Invalid request input."));
    }

    private String validRequest() {
        return """
                {
                  "assessmentResult": {
                    "category": "Moderate",
                    "inputSummary": {
                      "locationName": "North Meadow",
                      "latitude": 25.2,
                      "longitude": 82.1,
                      "crop": "Rice",
                      "growthStage": "Vegetative",
                      "rainfallMm": 35,
                      "elevationMeters": 42,
                      "drainageCondition": "AVERAGE"
                    },
                    "rulesTriggered": ["demo rule"],
                    "explanation": "Demo only",
                    "timestamp": "2026-10-22T00:00:00Z",
                    "dataLabel": "DEMONSTRATION INPUTS — NOT LIVE DATA"
                  },
                  "crop": "Rice",
                  "growthStage": "Vegetative",
                  "language": "ENGLISH"
                }
                """;
    }
}
