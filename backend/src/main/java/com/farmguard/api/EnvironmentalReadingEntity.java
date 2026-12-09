package com.farmguard.api;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "environmental_readings")
public class EnvironmentalReadingEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String fieldId;

    @Column(nullable = false)
    private Double latitude;

    @Column(nullable = false)
    private Double longitude;

    // Weather readings (Open-Meteo)
    private Double temperatureC;
    private Double relativeHumidityPercent;
    private Double precipitation1dMm;
    private Double precipitation7dMm;
    private Double windSpeedKmh;
    private Double et0Mm;

    // Air Quality readings (CPCB / Open-Meteo AQI)
    private Integer aqi;
    private String aqiCategory;
    private Double pm25;
    private Double pm10;
    private String aqiStationName;
    private Double aqiStationDistanceKm;

    @Column(nullable = false)
    private String weatherSource;

    @Column(nullable = false)
    private String aqiSource;

    @Column(nullable = false)
    private Instant observationTime;

    @Column(nullable = false)
    private Instant retrievalTime;

    public EnvironmentalReadingEntity() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getFieldId() { return fieldId; }
    public void setFieldId(String fieldId) { this.fieldId = fieldId; }

    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }

    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }

    public Double getTemperatureC() { return temperatureC; }
    public void setTemperatureC(Double temperatureC) { this.temperatureC = temperatureC; }

    public Double getRelativeHumidityPercent() { return relativeHumidityPercent; }
    public void setRelativeHumidityPercent(Double relativeHumidityPercent) { this.relativeHumidityPercent = relativeHumidityPercent; }

    public Double getPrecipitation1dMm() { return precipitation1dMm; }
    public void setPrecipitation1dMm(Double precipitation1dMm) { this.precipitation1dMm = precipitation1dMm; }

    public Double getPrecipitation7dMm() { return precipitation7dMm; }
    public void setPrecipitation7dMm(Double precipitation7dMm) { this.precipitation7dMm = precipitation7dMm; }

    public Double getWindSpeedKmh() { return windSpeedKmh; }
    public void setWindSpeedKmh(Double windSpeedKmh) { this.windSpeedKmh = windSpeedKmh; }

    public Double getEt0Mm() { return et0Mm; }
    public void setEt0Mm(Double et0Mm) { this.et0Mm = et0Mm; }

    public Integer getAqi() { return aqi; }
    public void setAqi(Integer aqi) { this.aqi = aqi; }

    public String getAqiCategory() { return aqiCategory; }
    public void setAqiCategory(String aqiCategory) { this.aqiCategory = aqiCategory; }

    public Double getPm25() { return pm25; }
    public void setPm25(Double pm25) { this.pm25 = pm25; }

    public Double getPm10() { return pm10; }
    public void setPm10(Double pm10) { this.pm10 = pm10; }

    public String getAqiStationName() { return aqiStationName; }
    public void setAqiStationName(String aqiStationName) { this.aqiStationName = aqiStationName; }

    public Double getAqiStationDistanceKm() { return aqiStationDistanceKm; }
    public void setAqiStationDistanceKm(Double aqiStationDistanceKm) { this.aqiStationDistanceKm = aqiStationDistanceKm; }

    public String getWeatherSource() { return weatherSource; }
    public void setWeatherSource(String weatherSource) { this.weatherSource = weatherSource; }

    public String getAqiSource() { return aqiSource; }
    public void setAqiSource(String aqiSource) { this.aqiSource = aqiSource; }

    public Instant getObservationTime() { return observationTime; }
    public void setObservationTime(Instant observationTime) { this.observationTime = observationTime; }

    public Instant getRetrievalTime() { return retrievalTime; }
    public void setRetrievalTime(Instant retrievalTime) { this.retrievalTime = retrievalTime; }
}
