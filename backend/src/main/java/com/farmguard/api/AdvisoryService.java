package com.farmguard.api;

import java.math.BigDecimal;
import java.util.List;
import java.util.Locale;
import java.util.regex.Pattern;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

@Service
public class AdvisoryService {
    private static final Logger LOGGER = LoggerFactory.getLogger(AdvisoryService.class);
    private static final Pattern HTML_TAG = Pattern.compile("<\\s*/?\\s*[a-zA-Z!][^>]*>");

    private final LlmAdvisoryClient llmClient;

    public AdvisoryService(LlmAdvisoryClient llmClient) {
        this.llmClient = llmClient;
    }

    public AdvisoryResponse create(AdvisoryRequest request) {
        validateAssessment(request.assessmentResult());
        String crop = canonical(request.crop());
        String stage = canonical(request.growthStage());
        AdvisoryRequest normalized = new AdvisoryRequest(
                request.assessmentResult(), crop, stage, request.language(), request.question());

        try {
            AdvisoryContent generated = llmClient.generate(createPrompt(normalized));
            if (isValid(generated)) {
                return new AdvisoryResponse(generated, "LLM · " + llmClient.provider(), "");
            }
            LOGGER.warn("OpenAI advisory response failed content validation; using rule-based fallback.");
        } catch (RuntimeException exception) {
            LOGGER.warn("OpenAI advisory generation failed ({}); using rule-based fallback.",
                    exception.getClass().getSimpleName());
        }
        return new AdvisoryResponse(
                fallback(normalized),
                "RULE-BASED FALLBACK",
                request.language() == AdvisoryLanguage.HINDI
                        ? "OpenAI मॉडल उपलब्ध नहीं था या उत्तर मान्य नहीं था; पूर्वनिर्धारित सामान्य मार्गदर्शन दिखाया गया है।"
                        : "The OpenAI model was unavailable or returned an invalid response; predefined general guidance is shown."
        );
    }

    private void validateAssessment(AssessmentResponse assessment) {
        if (assessment == null || assessment.category() == null || assessment.inputSummary() == null) {
            throw new IllegalArgumentException("A complete backend demonstration assessment is required.");
        }
        AssessmentInputSummary inputs = assessment.inputSummary();
        if (inputs.rainfallMm() == null
                || inputs.rainfallMm().compareTo(BigDecimal.ZERO) < 0
                || inputs.rainfallMm().compareTo(new BigDecimal("300")) > 0
                || inputs.elevationMeters() == null
                || inputs.elevationMeters().compareTo(new BigDecimal("-20")) < 0
                || inputs.elevationMeters().compareTo(new BigDecimal("1000")) > 0
                || inputs.drainageCondition() == null) {
            throw new IllegalArgumentException("Assessment environmental inputs are incomplete or outside supported bounds.");
        }
    }

    private String createPrompt(AdvisoryRequest request) {
        AssessmentInputSummary inputs = request.assessmentResult().inputSummary();
        String lang = request.language() == AdvisoryLanguage.HINDI ? "Hindi" : "English";
        String farmerQuestion = (request.question() != null && !request.question().isBlank())
                ? "Specific farmer question: \"" + request.question().trim() + "\""
                : "No specific farmer question provided; provide general proactive advice.";

        return """
                You are FarmGuard's agricultural advisory assistant powered by a pretrained OpenAI model.
                You provide cautious, practical, preventive flood-preparedness and crop-protection guidance.
                
                Return ONLY a JSON object with exactly these fields:
                - "summary": string (2-4 sentences explaining the risk assessment in the context of this crop and stage)
                - "actions": array of 3 to 5 strings (concrete, practical preventive steps for the farmer)
                - "monitor": string (what specific crop/field signs or weather alerts to monitor)
                - "consult": string (who to contact, e.g. local agricultural extension officer, and when)
                - "uncertainty": string (clear disclaimer about local variance and conditions)
                
                Write EVERY field in %s.
                
                FarmGuard Assessment Context:
                - Location: %s (coordinates: %s, %s)
                - Crop: %s
                - Growth stage: %s
                - Assessed flood risk category: %s
                - Hypothetical 24h rainfall input: %s mm
                - Elevation proxy: %s m
                - Drainage condition: %s
                - %s
                
                Rules and Boundaries:
                1. Clearly explain the assessed risk category (%s) for this specific crop and stage.
                2. If the farmer asked a question, directly address it in the summary and actions.
                3. The input values and risk categories are demonstration prototype data, NOT official alerts or live sensor readings.
                4. You must NOT invent live weather conditions, soil moisture readings, or official emergency bulletins.
                5. Do NOT prescribe unverified chemical pesticides or fertilizers.
                6. Emphasize human safety: never enter rapidly moving floodwaters. Always recommend consulting local Krishi Vigyan Kendra (KVK) or agricultural extension officers for farm-level decisions.
                7. Do not include markdown formatting or backticks outside the JSON. Return valid JSON only.
                """.formatted(
                lang,
                inputs.locationName() != null ? inputs.locationName() : "Demonstration Location",
                inputs.latitude() != null ? inputs.latitude().toPlainString() : "25.2",
                inputs.longitude() != null ? inputs.longitude().toPlainString() : "82.1",
                request.crop(),
                request.growthStage(),
                request.assessmentResult().category().displayName(),
                inputs.rainfallMm().toPlainString(),
                inputs.elevationMeters().toPlainString(),
                inputs.drainageCondition().name(),
                farmerQuestion,
                request.assessmentResult().category().displayName()
        );
    }

    private boolean isValid(AdvisoryContent content) {
        if (content == null || content.actions() == null || content.actions().size() < 3 || content.actions().size() > 6) {
            return false;
        }
        return isValidText(content.summary(), 1500)
                && content.actions().stream().allMatch(action -> isValidText(action, 500))
                && isValidText(content.monitor(), 1000)
                && isValidText(content.consult(), 1000)
                && isValidText(content.uncertainty(), 1000);
    }

    private boolean isValidText(String text, int maxLength) {
        return text != null
                && !text.isBlank()
                && text.length() <= maxLength
                && !HTML_TAG.matcher(text).find()
                && text.chars().noneMatch(c -> Character.isISOControl(c) && c != '\n' && c != '\r' && c != '\t');
    }

    private AdvisoryContent fallback(AdvisoryRequest request) {
        boolean hindi = request.language() == AdvisoryLanguage.HINDI;
        String crop = request.crop().toLowerCase(Locale.ROOT);
        String cropMonitor = switch (crop) {
            case "rice" -> hindi
                    ? "धान में पानी की अवधि और पौधों की स्थिति पर नज़र रखें; सहनशीलता किस्म और अवस्था के अनुसार बदलती है।"
                    : "For rice, note any standing-water duration and plant condition; tolerance varies by variety and stage.";
            case "maize" -> hindi
                    ? "मक्का में खेत के निचले हिस्सों में रुके पानी और पौधों की स्थिति देखें, यदि ऐसा करना सुरक्षित हो।"
                    : "For maize, if safe, observe standing water in low spots and note plant condition.";
            case "wheat" -> hindi
                    ? "गेहूँ में निचले हिस्सों में रुके पानी और पौधों की स्थिति देखें, यदि ऐसा करना सुरक्षित हो।"
                    : "For wheat, if safe, observe standing water in low spots and note plant condition.";
            default -> hindi
                    ? "चुनी गई फसल के लिए स्थानीय कृषि विशेषज्ञ से उपयुक्त निगरानी की पुष्टि करें।"
                    : "Ask a local agricultural professional which crop-specific signs are useful to monitor.";
        };

        List<String> actions = hindi
                ? List.of(
                        "केवल सुरक्षित होने पर खेत के पास की नालियों और निकास मार्गों की जाँच करें; पानी में न उतरें।",
                        "बीज, औज़ार और अन्य भंडारित सामग्री को सुरक्षित, सूखी और ऊँची जगह पर रखें, यदि संभव हो।",
                        "संतृप्त मिट्टी पर अनावश्यक आवाजाही या काम टालें; मिट्टी की स्थिति स्थानीय सलाह से जाँचें।",
                        "किसी भी कीटनाशक या उर्वरक का उपयोग इस डेमो सलाह के आधार पर न करें।"
                )
                : List.of(
                        "Check nearby drains and outlets only from a safe location; do not enter floodwater.",
                        "Where practical, keep seed, tools, and stored supplies in a dry, raised, secure place.",
                        "Avoid unnecessary traffic or field work on saturated soil; seek local advice on soil conditions.",
                        "Do not apply pesticide or fertilizer based on this demonstration advisory."
                );
        String summary = hindi
                ? request.crop() + " (" + request.growthStage() + ") के लिए सावधानीपूर्वक सामान्य तैयारी के कदम।"
                : "Cautious, general preparation steps for " + request.crop() + " at the " + request.growthStage() + " stage.";
        String monitor = hindi
                ? cropMonitor + " मौसम और स्थानीय प्रशासन की आधिकारिक सूचनाएँ देखें।"
                : cropMonitor + " Follow official local weather and authority updates.";
        String consult = hindi
                ? "यदि पानी खेत तक पहुँचे, फसल प्रभावित दिखे, या निर्णय तत्काल आवश्यक हो, तो स्थानीय कृषि विस्तार अधिकारी और आधिकारिक स्रोत से सलाह लें।"
                : "If water reaches the field, crops appear affected, or a decision is time-sensitive, contact a local agricultural extension officer and consult official sources.";
        String uncertainty = hindi
                ? "यह डेमो आकलन और सामान्य मार्गदर्शन है; इससे बाढ़ होने का अनुमान नहीं लगाया जा सकता। स्थानीय स्थिति, किस्म और फसल अवस्था के अनुसार उपयुक्त कदम बदल सकते हैं।"
                : "This is a demo assessment and general guidance; it cannot predict whether flooding will occur. Suitable actions depend on local conditions, variety, and crop stage.";
        return new AdvisoryContent(summary, actions, monitor, consult, uncertainty);
    }

    private String canonical(String value) {
        String normalized = value.trim().toLowerCase(Locale.ROOT);
        return switch (normalized) {
            case "rice" -> "Rice";
            case "maize" -> "Maize";
            case "wheat" -> "Wheat";
            case "sowing" -> "Sowing";
            case "germination" -> "Germination";
            case "seedling" -> "Seedling";
            case "vegetative" -> "Vegetative";
            case "tillering" -> "Tillering";
            case "flowering" -> "Flowering";
            case "fruiting" -> "Fruiting";
            case "maturity" -> "Maturity";
            case "harvest" -> "Harvest";
            default -> "Other";
        };
    }
}
