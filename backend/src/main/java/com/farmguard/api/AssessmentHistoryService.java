package com.farmguard.api;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AssessmentHistoryService {
    private static final String RULE_VERSION = "demo-rules-v1";

    private final AssessmentHistoryRepository repository;

    public AssessmentHistoryService(AssessmentHistoryRepository repository) {
        this.repository = repository;
    }

    @Transactional
    public void save(AssessmentResponse response) {
        repository.save(new AssessmentHistoryEntity(response, RULE_VERSION));
    }

    @Transactional(readOnly = true)
    public List<AssessmentHistorySummary> find(
            LocalDate from,
            LocalDate to,
            String location,
            String category,
            String crop
    ) {
        if (from != null && to != null && from.isAfter(to)) {
            throw new IllegalArgumentException("The start date must be on or before the end date.");
        }
        RiskCategory parsedCategory = parseCategory(category);
        Instant fromTimestamp = from == null ? null : from.atStartOfDay().toInstant(ZoneOffset.UTC);
        Instant toTimestampExclusive = to == null ? null : to.plusDays(1).atStartOfDay().toInstant(ZoneOffset.UTC);
        return repository.findFiltered(
                        fromTimestamp, toTimestampExclusive, normalizeFilter(location), parsedCategory, normalizeFilter(crop))
                .stream()
                .map(AssessmentHistorySummary::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public AssessmentHistoryDetail findById(UUID id) {
        return repository.findById(id)
                .map(AssessmentHistoryDetail::from)
                .orElse(null);
    }

    @Transactional
    public long clear() {
        long count = repository.count();
        repository.deleteAll();
        return count;
    }

    private RiskCategory parseCategory(String category) {
        if (category == null || category.isBlank() || category.equalsIgnoreCase("all")) {
            return null;
        }
        try {
            return RiskCategory.valueOf(category.trim().toUpperCase());
        } catch (IllegalArgumentException exception) {
            throw new IllegalArgumentException("Category must be Low, Moderate, or High.");
        }
    }

    private String normalizeFilter(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        String normalized = value.trim();
        if (normalized.length() > 120) {
            throw new IllegalArgumentException("Location and crop filters must be 120 characters or fewer.");
        }
        return normalized;
    }
}
