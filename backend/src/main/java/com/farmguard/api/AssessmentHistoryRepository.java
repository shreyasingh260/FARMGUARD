package com.farmguard.api;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface AssessmentHistoryRepository extends JpaRepository<AssessmentHistoryEntity, UUID> {
    @Query("""
            select distinct history from AssessmentHistoryEntity history
            where (:fromTimestamp is null or history.assessedAt >= :fromTimestamp)
              and (:toTimestamp is null or history.assessedAt < :toTimestamp)
              and (:location is null or lower(history.locationName) like lower(concat('%', :location, '%')))
              and (:category is null or history.category = :category)
              and (:crop is null or lower(history.crop) like lower(concat('%', :crop, '%')))
            order by history.assessedAt desc
            """)
    List<AssessmentHistoryEntity> findFiltered(
            @Param("fromTimestamp") Instant fromTimestamp,
            @Param("toTimestamp") Instant toTimestamp,
            @Param("location") String location,
            @Param("category") RiskCategory category,
            @Param("crop") String crop
    );
}
