package com.farmguard.api;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class AssessmentHistoryController {
    private final AssessmentHistoryService historyService;

    public AssessmentHistoryController(AssessmentHistoryService historyService) {
        this.historyService = historyService;
    }

    @GetMapping("/api/history")
    public List<AssessmentHistorySummary> history(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String crop
    ) {
        return historyService.find(from, to, location, category, crop);
    }

    @GetMapping("/api/history/{id}")
    public ResponseEntity<?> assessment(@PathVariable UUID id) {
        AssessmentHistoryDetail detail = historyService.findById(id);
        if (detail == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Assessment history record was not found."));
        }
        return ResponseEntity.ok(detail);
    }

    @DeleteMapping("/api/history")
    public Map<String, Long> clearHistory() {
        return Map.of("deletedCount", historyService.clear());
    }
}
