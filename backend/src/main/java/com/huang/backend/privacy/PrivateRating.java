package com.huang.backend.privacy;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "privacy_ratings", uniqueConstraints = @UniqueConstraint(columnNames = {"campaign_id", "voter_hash"}))
public class PrivateRating {
    @Id public UUID id;
    @Column(name = "campaign_id", nullable = false) public UUID campaignId;
    @Column(name = "voter_hash", nullable = false, length = 64) public String voterHash;
    @Column(name = "speed_ciphertext", nullable = false, length = 1024) public String speed;
    @Column(name = "quality_ciphertext", nullable = false, length = 1024) public String quality;
    @Column(name = "created_at", nullable = false) public Instant createdAt;
    protected PrivateRating() {}
    public PrivateRating(UUID campaignId, String voterHash, String speed, String quality) {
        this.id = UUID.randomUUID(); this.campaignId = campaignId; this.voterHash = voterHash;
        this.speed = speed; this.quality = quality; this.createdAt = Instant.now();
    }
}
