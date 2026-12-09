package com.farmguard.api;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EnvironmentalReadingRepository extends JpaRepository<EnvironmentalReadingEntity, Long> {

    Optional<EnvironmentalReadingEntity> findFirstByFieldIdOrderByRetrievalTimeDesc(String fieldId);

    List<EnvironmentalReadingEntity> findTop10ByFieldIdOrderByRetrievalTimeDesc(String fieldId);

    @Query("SELECT DISTINCT e.fieldId FROM EnvironmentalReadingEntity e")
    List<String> findDistinctFieldIds();
}
