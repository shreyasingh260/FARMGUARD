package com.farmguard.api;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.concurrent.TimeoutException;
import java.util.List;

import org.junit.jupiter.api.Test;

class AdvisoryServiceTest {
    private final LlmAdvisoryClient llmClient = mock(LlmAdvisoryClient.class);
    private final AdvisoryService service = new AdvisoryService(llmClient);

    @Test
    void unavailableProviderReturnsStructuredEnglishFallback() {
        when(llmClient.generate(anyString())).thenThrow(new IllegalStateException("No key"));

        AdvisoryResponse response = service.create(request(AdvisoryLanguage.ENGLISH));

        assertEquals("RULE-BASED FALLBACK", response.source());
        assertEquals(4, response.advisory().actions().size());
        assertEquals(true, response.advisory().uncertainty().contains("cannot predict"));
        assertEquals(true, response.notice().contains("predefined general guidance"));
    }

    @Test
    void providerErrorReturnsHindiFallback() {
        when(llmClient.generate(anyString())).thenThrow(new IllegalStateException("Provider unavailable"));

        AdvisoryResponse response = service.create(request(AdvisoryLanguage.HINDI));

        assertEquals("RULE-BASED FALLBACK", response.source());
        assertEquals(true, response.advisory().summary().contains("Rice"));
        assertEquals(true, response.advisory().uncertainty().contains("बाढ़"));
        assertEquals(true, response.notice().contains("पूर्वनिर्धारित"));
    }

    @Test
    void providerTimeoutFallsBackWithoutFailingTheAdvisoryRequest() {
        when(llmClient.generate(anyString())).thenThrow(
                new IllegalStateException("LLM request timed out", new TimeoutException()));

        AdvisoryResponse response = service.create(request(AdvisoryLanguage.ENGLISH));

        assertEquals("RULE-BASED FALLBACK", response.source());
        assertEquals(4, response.advisory().actions().size());
        assertEquals(true, response.notice().contains("predefined general guidance"));
    }

    @Test
    void invalidProviderOutputUsesFallback() {
        when(llmClient.generate(anyString())).thenReturn(new AdvisoryContent(
                "Too short", List.of("One action"), "Monitor", "Consult", "Uncertain"));

        AdvisoryResponse response = service.create(request(AdvisoryLanguage.ENGLISH));

        assertEquals("RULE-BASED FALLBACK", response.source());
        assertEquals(4, response.advisory().actions().size());
    }

    @Test
    void unsafeMarkupFromProviderUsesFallback() {
        when(llmClient.generate(anyString())).thenReturn(new AdvisoryContent(
                "<script>alert(1)</script>", List.of("One", "Two", "Three"),
                "Monitor", "Consult", "Uncertain"));

        AdvisoryResponse response = service.create(request(AdvisoryLanguage.ENGLISH));

        assertEquals("RULE-BASED FALLBACK", response.source());
    }

    @Test
    void completeProviderOutputIsReturned() {
        AdvisoryContent content = new AdvisoryContent(
                "General preparation only.",
                List.of("Check outlets safely.", "Store supplies dry.", "Follow local updates."),
                "Observe only from safe locations.",
                "Ask an extension officer for field-specific decisions.",
                "This is not a forecast and local conditions vary.");
        when(llmClient.generate(anyString())).thenReturn(content);
        when(llmClient.provider()).thenReturn("test-compatible");

        AdvisoryResponse response = service.create(request(AdvisoryLanguage.ENGLISH));

        assertEquals(content, response.advisory());
        assertEquals("LLM · test-compatible", response.source());
    }

    @Test
    void incompleteAssessmentIsRejected() {
        AdvisoryRequest request = new AdvisoryRequest(null, "Rice", "Vegetative", AdvisoryLanguage.ENGLISH);

        assertThrows(IllegalArgumentException.class, () -> service.create(request));
    }

    @Test
    void advisoryWithFarmerQuestionPassesToModel() {
        AdvisoryContent content = new AdvisoryContent(
                "Clear drainage immediately to protect young seedlings.",
                List.of("Clear shallow field outlets.", "Dig peripheral ditches.", "Check water levels frequently."),
                "Monitor pooled water in low spots.",
                "Consult the local KVK extension officer.",
                "This is general guidance and field topography varies.");
        when(llmClient.generate(anyString())).thenReturn(content);
        when(llmClient.provider()).thenReturn("OpenAI (gpt-4o-mini)");

        AssessmentInputSummary inputs = new AssessmentInputSummary(
                "North Meadow", new BigDecimal("25.2"), new BigDecimal("82.1"),
                "Rice", "Vegetative", new BigDecimal("35"), new BigDecimal("42"),
                DrainageCondition.AVERAGE);
        AssessmentResponse assessment = new AssessmentResponse(
                RiskCategory.MODERATE, inputs, List.of("demo rule"), "Demo only",
                Instant.parse("2026-10-22T00:00:00Z"), "DEMONSTRATION INPUTS — NOT LIVE DATA");
        AdvisoryRequest requestWithQuestion = new AdvisoryRequest(
                assessment, "Rice", "Vegetative", AdvisoryLanguage.ENGLISH, "Should I clear field drainage now?");

        AdvisoryResponse response = service.create(requestWithQuestion);

        assertEquals(content, response.advisory());
        assertEquals("LLM · OpenAI (gpt-4o-mini)", response.source());
    }

    private AdvisoryRequest request(AdvisoryLanguage language) {
        AssessmentInputSummary inputs = new AssessmentInputSummary(
                "North Meadow", new BigDecimal("25.2"), new BigDecimal("82.1"),
                "Rice", "Vegetative", new BigDecimal("35"), new BigDecimal("42"),
                DrainageCondition.AVERAGE);
        AssessmentResponse assessment = new AssessmentResponse(
                RiskCategory.MODERATE, inputs, List.of("demo rule"), "Demo only",
                Instant.parse("2026-10-22T00:00:00Z"), "DEMONSTRATION INPUTS — NOT LIVE DATA");
        return new AdvisoryRequest(assessment, "Rice", "Vegetative", language);
    }
}
