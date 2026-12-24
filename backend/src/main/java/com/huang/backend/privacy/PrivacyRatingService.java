package com.huang.backend.privacy;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.nio.charset.StandardCharsets;
import java.math.BigInteger;
import java.util.*;
import static com.huang.backend.privacy.PrivacyDtos.*;

@Service
public class PrivacyRatingService {
    private final CampaignRepository campaigns;
    private final PrivateRatingRepository ratings;
    public PrivacyRatingService(CampaignRepository campaigns, PrivateRatingRepository ratings) {
        this.campaigns = campaigns; this.ratings = ratings;
    }
    @Transactional
    public CampaignView create(CreateCampaign input) {
        Paillier.modulus(input.n());
        if (input.title() == null || input.title().isBlank() || input.title().length() > 100 ||
                input.minimumResponses() < 3 || input.minimumResponses() > 100)
            throw new IllegalArgumentException("批次名称或最低人数不合法");
        if (campaigns.existsByClosedFalse())
            throw new ResponseStatusException(HttpStatus.CONFLICT, "请先结束当前开放的评价批次");
        return campaigns.save(new PrivacyCampaign(input.title().strip(), input.n(), input.minimumResponses())).view();
    }
    @Transactional(readOnly = true)
    public List<CampaignView> list() {
        return campaigns.findTop100ByOrderByCreatedAtDesc().stream().map(PrivacyCampaign::view).toList();
    }
    public static String context(UUID id, String username) {
        return id + ":" + Base64.getUrlEncoder().withoutPadding().encodeToString(username.getBytes(StandardCharsets.UTF_8));
    }
    @Transactional(readOnly = true)
    public ActiveCampaign active(String username) {
        return campaigns.findFirstByClosedFalseOrderByCreatedAtDesc().map(c -> new ActiveCampaign(c.view(),
                context(c.id, username), ratings.existsByCampaignIdAndVoterHash(c.id, Paillier.voterHash(c.id.toString(), username))))
                .orElse(null);
    }
    @Transactional
    public void submit(UUID id, String username, Submission input) {
        if (input == null) throw new IllegalArgumentException("评分不能为空");
        // The same row lock serializes submission, closing, capacity and duplicate checks.
        PrivacyCampaign campaign = locked(id);
        if (campaign.closed) throw new ResponseStatusException(HttpStatus.CONFLICT, "该评价批次已关闭");
        String voter = Paillier.voterHash(id.toString(), username);
        if (ratings.existsByCampaignIdAndVoterHash(id, voter))
            throw new ResponseStatusException(HttpStatus.CONFLICT, "你已参与本批次评价");
        if (ratings.countByCampaignId(id) >= 1000)
            throw new ResponseStatusException(HttpStatus.CONFLICT, "该批次评价人数已达上限");
        BigInteger n = Paillier.modulus(campaign.n);
        Paillier.verify(n, input.speed(), context(id, username) + ":speed");
        Paillier.verify(n, input.quality(), context(id, username) + ":quality");
        ratings.saveAndFlush(new PrivateRating(id, voter, input.speed().ciphertext(), input.quality().ciphertext()));
    }
    @Transactional
    public CampaignView close(UUID id) {
        PrivacyCampaign campaign = locked(id);
        campaign.closed = true;
        return campaigns.saveAndFlush(campaign).view();
    }
    @Transactional(readOnly = true)
    public Statistics statistics(UUID id) {
        PrivacyCampaign c = campaigns.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "评价批次不存在"));
        long count = ratings.countByCampaignId(id);
        // Never release evolving aggregates: successive snapshots would reveal the latest rating.
        if (!c.closed || count < c.minimumResponses) return new Statistics(c.view(), count, false, null, null);
        List<PrivateRating> values = ratings.findAllByCampaignId(id);
        BigInteger n = Paillier.modulus(c.n);
        return new Statistics(c.view(), count, true,
                Paillier.aggregate(n, values.stream().map(r -> r.speed).toList()),
                Paillier.aggregate(n, values.stream().map(r -> r.quality).toList()));
    }
    private PrivacyCampaign locked(UUID id) {
        return campaigns.lockById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "评价批次不存在"));
    }
}
