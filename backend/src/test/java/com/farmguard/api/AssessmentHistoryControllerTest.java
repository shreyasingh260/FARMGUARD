package com.farmguard.api;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.LocalDate;
import java.time.ZoneOffset;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class AssessmentHistoryControllerTest {
    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private AssessmentHistoryRepository historyRepository;

    @BeforeEach
    void clearTestData() {
        historyRepository.deleteAll();
    }

    @Test
    void emptyHistoryReturnsAnEmptyList() throws Exception {
        mockMvc.perform(get("/api/history"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
    }

    @Test
    void completedAssessmentIsPersistedAndCanBeRetrievedWithDetails() throws Exception {
        String response = mockMvc.perform(post("/api/assess")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(assessmentRequest("60", "15", "AVERAGE", "Rice", "North Meadow")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.category").value("Moderate"))
                .andReturn().getResponse().getContentAsString();
        String assessmentTimestamp = com.jayway.jsonpath.JsonPath.read(response, "$.timestamp");

        mockMvc.perform(get("/api/history"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].locationName").value("North Meadow"))
                .andExpect(jsonPath("$[0].category").value("Moderate"))
                .andExpect(jsonPath("$[0].crop").value("Rice"))
                .andExpect(jsonPath("$[0].ruleVersion").value("demo-rules-v1"))
                .andExpect(jsonPath("$[0].demoDataStatus").value("DEMONSTRATION INPUTS — NOT LIVE DATA"));

        String id = com.jayway.jsonpath.JsonPath.read(
                mockMvc.perform(get("/api/history")).andReturn().getResponse().getContentAsString(), "$[0].id");
        mockMvc.perform(get("/api/history/{id}", id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.assessment.timestamp").value(assessmentTimestamp))
                .andExpect(jsonPath("$.assessment.inputSummary.rainfallMm").value(60))
                .andExpect(jsonPath("$.assessment.inputSummary.elevationMeters").value(15))
                .andExpect(jsonPath("$.assessment.rulesTriggered.length()").value(3));
    }

    @Test
    void filtersHistoryByDateLocationCategoryAndCrop() throws Exception {
        save("20", "100", "GOOD", "Wheat", "East Orchard");
        save("60", "15", "AVERAGE", "Rice", "North Meadow");
        save("120", "10", "POOR", "Maize", "River Bend");
        String today = LocalDate.now(ZoneOffset.UTC).toString();

        mockMvc.perform(get("/api/history")
                        .param("from", today)
                        .param("to", today)
                        .param("location", "north")
                        .param("category", "Moderate")
                        .param("crop", "rice"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].locationName").value("North Meadow"))
                .andExpect(jsonPath("$[0].crop").value("Rice"));
    }

    @Test
    void invalidFilterAndMissingDetailReturnUsefulErrors() throws Exception {
        mockMvc.perform(get("/api/history").param("category", "Severe"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Invalid request input."));
        mockMvc.perform(get("/api/history/00000000-0000-0000-0000-000000000000"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Assessment history record was not found."));
    }

    @Test
    void clearHistoryRequiresDeleteRequestAndLeavesDatabaseEmpty() throws Exception {
        save("20", "100", "GOOD", "Wheat", "East Orchard");
        mockMvc.perform(delete("/api/history"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.deletedCount").value(1));
        mockMvc.perform(get("/api/history"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
    }

    @Test
    void corsAllowsBrowserDeleteRequestsFromConfiguredFrontend() throws Exception {
        mockMvc.perform(options("/api/history")
                        .header("Origin", "http://127.0.0.1:5173")
                        .header("Access-Control-Request-Method", "DELETE"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Methods",
                        org.hamcrest.Matchers.containsString("DELETE")));
    }

    private void save(String rainfall, String elevation, String drainage, String crop, String location) throws Exception {
        mockMvc.perform(post("/api/assess")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(assessmentRequest(rainfall, elevation, drainage, crop, location)))
                .andExpect(status().isOk());
    }

    private String assessmentRequest(String rainfall, String elevation, String drainage, String crop, String location) {
        return """
                {
                  "locationName": "%s",
                  "latitude": 25.2,
                  "longitude": 82.1,
                  "crop": "%s",
                  "growthStage": "Vegetative",
                  "rainfallMm": %s,
                  "elevationMeters": %s,
                  "drainageCondition": "%s"
                }
                """.formatted(location, crop, rainfall, elevation, drainage);
    }
}
