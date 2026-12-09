package com.farmguard.api;

import com.fasterxml.jackson.annotation.JsonValue;

public enum RiskCategory {
    LOW("Low"),
    MODERATE("Moderate"),
    HIGH("High");

    private final String displayName;

    RiskCategory(String displayName) {
        this.displayName = displayName;
    }

    @JsonValue
    public String displayName() {
        return displayName;
    }

    public static RiskCategory from(String value) {
        if (value == null) return MODERATE;
        for (RiskCategory cat : values()) {
            if (cat.name().equalsIgnoreCase(value) || cat.displayName.equalsIgnoreCase(value)) {
                return cat;
            }
        }
        return MODERATE;
    }
}
