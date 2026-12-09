package com.farmguard.api;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/environment")
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173"})
public class EnvironmentalController {

    private final EnvironmentalService environmentalService;

    public EnvironmentalController(EnvironmentalService environmentalService) {
        this.environmentalService = environmentalService;
    }

    @PostMapping("/fetch")
    public ResponseEntity<?> fetchEnvironment(@RequestBody Map<String, Object> payload) {
        try {
            String fieldId = payload.get("fieldId") != null ? payload.get("fieldId").toString() : "default-field";
            Double lat = Double.valueOf(payload.get("latitude").toString());
            Double lon = Double.valueOf(payload.get("longitude").toString());

            EnvironmentalReadingEntity reading = environmentalService.fetchAndSave(fieldId, lat, lon);
            return ResponseEntity.ok(reading);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/latest")
    public ResponseEntity<?> getLatest(@RequestParam(defaultValue = "default-field") String fieldId) {
        return environmentalService.getLatestForField(fieldId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.noContent().build());
    }

    @GetMapping("/history")
    public ResponseEntity<List<EnvironmentalReadingEntity>> getHistory(@RequestParam(defaultValue = "default-field") String fieldId) {
        return ResponseEntity.ok(environmentalService.getHistoryForField(fieldId));
    }
}
