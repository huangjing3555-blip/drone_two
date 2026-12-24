package com.huang.backend.privacy;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "privacy_rating_campaigns")
public class PrivacyCampaign {
    @Id public UUID id;
    @Column(nullable = false, length = 100) public String title;
    @Column(name = "public_modulus", nullable = false, length = 512) public String n;
    @Column(name = "minimum_responses", nullable = false) public int minimumResponses;
    @Column(nullable = false) public boolean closed;
    @Column(name = "created_at", nullable = false) public Instant createdAt;
    protected PrivacyCampaign() {}
    public PrivacyCampaign(String title, String n, int minimumResponses) {
        this.id = UUID.randomUUID(); this.title = title; this.n = n;
        this.minimumResponses = minimumResponses; this.createdAt = Instant.now();
    }
    public PrivacyDtos.CampaignView view() {
        return new PrivacyDtos.CampaignView(id, title, n, Paillier.fingerprint(n), minimumResponses, closed, createdAt);
    }
}
