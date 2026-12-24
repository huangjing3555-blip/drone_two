package com.huang.backend.privacy;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;

public interface PrivateRatingRepository extends JpaRepository<PrivateRating, UUID> {
    boolean existsByCampaignIdAndVoterHash(UUID campaignId, String voterHash);
    long countByCampaignId(UUID campaignId);
    List<PrivateRating> findAllByCampaignId(UUID campaignId);
}
