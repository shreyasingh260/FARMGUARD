package com.farmguard.api;

import java.util.Map;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class AssessmentController {
    private final MlAssessmentService mlService;
    private final DemoAssessmentService demoService;
    private final AssessmentHistoryService historyService;

    public AssessmentController(
            MlAssessmentService mlService,
            DemoAssessmentService demoService,
            AssessmentHistoryService historyService
    ) {
        this.mlService = mlService;
        this.demoService = demoService;
        this.historyService = historyService;
    }

    @PostMapping("/api/assess")
    public AssessmentResponse assess(
            @Valid @RequestBody AssessmentRequest request,
            @RequestParam(defaultValue = "true") boolean saveToHistory,
            @RequestParam(defaultValue = "false") boolean forceDemo
    ) {
        AssessmentResponse response = forceDemo ? demoService.assess(request) : mlService.assess(request);
        if (saveToHistory) {
            historyService.save(response);
        }
        return response;
    }

    @GetMapping("/api/ml/status")
    public Map<String, Object> mlStatus() {
        return mlService.checkStatus();
    }
}
