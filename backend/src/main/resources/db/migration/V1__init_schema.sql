-- FarmGuard PostgreSQL / Relational Schema Migration V1
-- Creates baseline tables for assessment history and environmental sensor history.

CREATE TABLE IF NOT EXISTS assessment_history (
    id UUID PRIMARY KEY,
    location_name VARCHAR(120) NOT NULL,
    latitude NUMERIC(9, 6) NOT NULL,
    longitude NUMERIC(9, 6) NOT NULL,
    rainfall_mm NUMERIC(7, 2) NOT NULL,
    elevation_meters NUMERIC(8, 2) NOT NULL,
    drainage_condition VARCHAR(16) NOT NULL,
    crop VARCHAR(40),
    growth_stage VARCHAR(40),
    category VARCHAR(16) NOT NULL,
    rule_version VARCHAR(40) NOT NULL,
    assessed_at TIMESTAMP WITH TIME ZONE NOT NULL,
    demo_data_status VARCHAR(80) NOT NULL,
    explanation VARCHAR(1000) NOT NULL
);

CREATE TABLE IF NOT EXISTS assessment_history_rules (
    assessment_id UUID NOT NULL REFERENCES assessment_history(id) ON DELETE CASCADE,
    rule_description VARCHAR(300) NOT NULL,
    rule_order INT NOT NULL,
    PRIMARY KEY (assessment_id, rule_order)
);

CREATE TABLE IF NOT EXISTS environmental_readings (
    id BIGSERIAL PRIMARY KEY,
    field_id VARCHAR(120) NOT NULL,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    temperature_c DOUBLE PRECISION,
    relative_humidity_percent DOUBLE PRECISION,
    precipitation1d_mm DOUBLE PRECISION,
    precipitation7d_mm DOUBLE PRECISION,
    wind_speed_kmh DOUBLE PRECISION,
    et0_mm DOUBLE PRECISION,
    aqi INT,
    aqi_category VARCHAR(60),
    pm25 DOUBLE PRECISION,
    pm10 DOUBLE PRECISION,
    aqi_station_name VARCHAR(120),
    aqi_station_distance_km DOUBLE PRECISION,
    weather_source VARCHAR(80) NOT NULL,
    aqi_source VARCHAR(80) NOT NULL,
    observation_time TIMESTAMP WITH TIME ZONE NOT NULL,
    retrieval_time TIMESTAMP WITH TIME ZONE NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_env_field_time ON environmental_readings(field_id, observation_time DESC);
CREATE INDEX IF NOT EXISTS idx_assessment_assessed_at ON assessment_history(assessed_at DESC);
