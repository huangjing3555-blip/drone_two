package com.huang.backend.privacy;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.util.*;

public interface CampaignRepository extends JpaRepository<PrivacyCampaign, UUID> {
    Optional<PrivacyCampaign> findFirstByClosedFalseOrderByCreatedAtDesc();
    List<PrivacyCampaign> findTop100ByOrderByCreatedAtDesc();
    boolean existsByClosedFalse();
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select c from PrivacyCampaign c where c.id = :id")
    Optional<PrivacyCampaign> lockById(@Param("id") UUID id);
}
