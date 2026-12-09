package com.farmguard.api;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;
import org.hibernate.annotations.UuidGenerator;

@Entity
@Table(name = "assessment_history")
public class AssessmentHistoryEntity {
    @Id
    @GeneratedValue
    @UuidGenerator
    @Column(nullable = false, updatable = false)
    private UUID id;

    @Column(nullable = false, length = 120)
    private String locationName;

    @Column(nullable = false, precision = 9, scale = 6)
    private BigDecimal latitude;

    @Column(nullable = false, precision = 9, scale = 6)
    private BigDecimal longitude;

    @Column(nullable = false, precision = 7, scale = 2)
    private BigDecimal rainfallMm;

    @Column(nullable = false, precision = 8, scale = 2)
    private BigDecimal elevationMeters;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 16)
    private DrainageCondition drainageCondition;

    @Column(length = 40)
    private String crop;

    @Column(length = 40)
    private String growthStage;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 16)
    private RiskCategory category;

    @Column(nullable = false, length = 40)
    private String ruleVersion;

    @Column(nullable = false)
    private Instant assessedAt;

    @Column(nullable = false, length = 80)
    private String demoDataStatus;

    @Column(nullable = false, length = 1000)
    private String explanation;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "assessment_history_rules", joinColumns = @JoinColumn(name = "assessment_id"))
    @OrderColumn(name = "rule_order")
    @Column(name = "rule_description", nullable = false, length = 300)
    private List<String> rulesTriggered = new ArrayList<>();

    protected AssessmentHistoryEntity() {
    }

    public AssessmentHistoryEntity(AssessmentResponse response, String ruleVersion) {
        AssessmentInputSummary inputs = response.inputSummary();
        this.locationName = inputs.locationName();
        this.latitude = inputs.latitude();
        this.longitude = inputs.longitude();
        this.rainfallMm = inputs.rainfallMm();
        this.elevationMeters = inputs.elevationMeters();
        this.drainageCondition = inputs.drainageCondition();
        this.crop = inputs.crop();
        this.growthStage = inputs.growthStage();
        this.category = response.category();
        this.ruleVersion = ruleVersion;
        this.assessedAt = response.timestamp();
        this.demoDataStatus = response.dataLabel();
        this.explanation = response.explanation();
        this.rulesTriggered = new ArrayList<>(response.rulesTriggered());
    }

    public UUID getId() { return id; }
    public String getLocationName() { return locationName; }
    public BigDecimal getLatitude() { return latitude; }
    public BigDecimal getLongitude() { return longitude; }
    public BigDecimal getRainfallMm() { return rainfallMm; }
    public BigDecimal getElevationMeters() { return elevationMeters; }
    public DrainageCondition getDrainageCondition() { return drainageCondition; }
    public String getCrop() { return crop; }
    public String getGrowthStage() { return growthStage; }
    public RiskCategory getCategory() { return category; }
    public String getRuleVersion() { return ruleVersion; }
    public Instant getAssessedAt() { return assessedAt; }
    public String getDemoDataStatus() { return demoDataStatus; }
    public String getExplanation() { return explanation; }
    public List<String> getRulesTriggered() { return List.copyOf(rulesTriggered); }
}
