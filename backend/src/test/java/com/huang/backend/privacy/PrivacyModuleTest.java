package com.huang.backend.privacy;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.validation.Validation;
import org.junit.jupiter.api.*;
import org.springframework.mock.web.*;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.server.ResponseStatusException;
import java.nio.file.*;
import java.util.*;
import java.util.concurrent.atomic.AtomicBoolean;
import static com.huang.backend.privacy.PrivacyDtos.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class PrivacyModuleTest {
    static ObjectMapper mapper = new ObjectMapper().findAndRegisterModules();
    static JsonNode fixture;
    CampaignRepository campaigns;
    PrivateRatingRepository ratings;
    PrivacyRatingService service;
    PrivacyCampaign campaign;
    UUID id;

    @BeforeAll static void fixture() throws Exception {
        Path path = Path.of("target/privacy-fixture.json");
        assertTrue(Files.exists(path), "Run node --test scripts/test-privacy.mjs from repository root first");
        fixture = mapper.readTree(path.toFile());
    }
    @BeforeEach void setup() {
        campaigns = mock(CampaignRepository.class); ratings = mock(PrivateRatingRepository.class);
        service = new PrivacyRatingService(campaigns, ratings);
        campaign = new PrivacyCampaign("配送体验", fixture.get("n").asText(), 3);
        id = UUID.fromString(fixture.get("campaign").asText()); campaign.id = id;
        when(campaigns.lockById(id)).thenReturn(Optional.of(campaign));
        when(campaigns.findById(id)).thenReturn(Optional.of(campaign));
        when(campaigns.saveAndFlush(any())).thenAnswer(a -> a.getArgument(0));
    }
    Submission submission(int index) throws Exception {
        JsonNode sample = fixture.get("samples").get(index);
        return new Submission(mapper.treeToValue(sample.get("speed"), EncryptedScore.class),
                mapper.treeToValue(sample.get("quality"), EncryptedScore.class));
    }
    String username(int index) { return fixture.get("samples").get(index).get("username").asText(); }

    @Test void browserProofsAndAggregationMatchJavaExactly() throws Exception {
        var n = Paillier.modulus(campaign.n);
        List<String> speed = new ArrayList<>(), quality = new ArrayList<>();
        for (int i = 0; i < 3; i++) {
            Submission s = submission(i);
            assertEquals(fixture.get("samples").get(i).get("context").asText(), PrivacyRatingService.context(id, username(i)));
            Paillier.verify(n, s.speed(), PrivacyRatingService.context(id, username(i)) + ":speed");
            Paillier.verify(n, s.quality(), PrivacyRatingService.context(id, username(i)) + ":quality");
            speed.add(s.speed().ciphertext()); quality.add(s.quality().ciphertext());
        }
        assertEquals(fixture.get("speedCiphertext").asText(), Paillier.aggregate(n, speed));
        assertEquals(fixture.get("qualityCiphertext").asText(), Paillier.aggregate(n, quality));
    }
    @Test void rejectsTamperingAndCrossUserMetricReplay() throws Exception {
        var n = Paillier.modulus(campaign.n); var s = submission(0);
        assertThrows(IllegalArgumentException.class, () -> Paillier.verify(n, s.speed(), PrivacyRatingService.context(id, username(1)) + ":speed"));
        assertThrows(IllegalArgumentException.class, () -> Paillier.verify(n, s.speed(), PrivacyRatingService.context(id, username(0)) + ":quality"));
        assertThrows(IllegalArgumentException.class, () -> Paillier.verify(n, new EncryptedScore("0", s.speed().proof()), "x"));
        assertThrows(IllegalArgumentException.class, () -> Paillier.modulus("f".repeat(512)));
        assertThrows(IllegalArgumentException.class, () -> Paillier.parse("00", 1024));
    }
    @Test void validatesCiphertextShapeBeforeExpensiveProofChecks() throws Exception {
        try (var factory = Validation.buildDefaultValidatorFactory()) {
            var validator = factory.getValidator();
            assertTrue(validator.validate(submission(0)).isEmpty());
            assertFalse(validator.validate(new Submission(null, null)).isEmpty());
            assertFalse(validator.validate(new EncryptedScore("a".repeat(1025), List.of())).isEmpty());
        }
    }
    @Test void persistsOnlyEncryptedMetrics() throws Exception {
        service.submit(id, username(0), submission(0));
        var capture = org.mockito.ArgumentCaptor.forClass(PrivateRating.class);
        verify(ratings).saveAndFlush(capture.capture());
        assertEquals(submission(0).speed().ciphertext(), capture.getValue().speed);
        assertEquals(64, capture.getValue().voterHash.length());
        assertNotEquals(username(0), capture.getValue().voterHash);
    }
    @Test void duplicateClosedAndFullCampaignsRejectBeforeWriting() throws Exception {
        var s = submission(0);
        when(ratings.existsByCampaignIdAndVoterHash(eq(id), anyString())).thenReturn(true);
        assertEquals(409, assertThrows(ResponseStatusException.class, () -> service.submit(id, username(0), s)).getStatusCode().value());
        when(ratings.existsByCampaignIdAndVoterHash(eq(id), anyString())).thenReturn(false);
        campaign.closed = true;
        assertThrows(ResponseStatusException.class, () -> service.submit(id, username(0), s));
        campaign.closed = false; when(ratings.countByCampaignId(id)).thenReturn(1000L);
        assertThrows(ResponseStatusException.class, () -> service.submit(id, username(0), s));
        verify(ratings, never()).saveAndFlush(any());
    }
    @Test void withholdsAggregatesUntilClosedAndThresholdMet() {
        when(ratings.countByCampaignId(id)).thenReturn(3L);
        assertNull(service.statistics(id).speedCiphertext());
        campaign.closed = true; when(ratings.countByCampaignId(id)).thenReturn(2L);
        assertFalse(service.statistics(id).available());
        verify(ratings, never()).findAllByCampaignId(any());
    }
    @Test void closedBatchReturnsImmutableWholeBatchAggregate() throws Exception {
        campaign.closed = true; when(ratings.countByCampaignId(id)).thenReturn(3L);
        List<PrivateRating> values = new ArrayList<>();
        for (int i=0; i<3; i++) values.add(new PrivateRating(id, "hash"+i, submission(i).speed().ciphertext(), submission(i).quality().ciphertext()));
        when(ratings.findAllByCampaignId(id)).thenReturn(values);
        var stats = service.statistics(id);
        assertTrue(stats.available()); assertEquals(3, stats.count());
        assertEquals(fixture.get("speedCiphertext").asText(), stats.speedCiphertext());
        assertEquals(stats, service.statistics(id));
        var s = submission(0);
        assertThrows(ResponseStatusException.class, () -> service.submit(id, "new-user", s));
    }
    @Test void handlesNoActiveMissingAndMultipleOpenCampaigns() {
        when(campaigns.findFirstByClosedFalseOrderByCreatedAtDesc()).thenReturn(Optional.empty());
        assertNull(service.active("user"));
        assertThrows(ResponseStatusException.class, () -> service.close(UUID.randomUUID()));
        when(campaigns.existsByClosedFalse()).thenReturn(true);
        assertThrows(ResponseStatusException.class, () -> service.create(new CreateCampaign("新批次", campaign.n, 3)));
        verify(campaigns, never()).save(any());
    }
    @Test void controllerEnforcesActualProjectRoleCodes() throws Exception {
        MockMvc mvc = MockMvcBuilders.standaloneSetup(new PrivacyRatingController(service)).build();
        String root = "/api/v1/privacy-rating";
        mvc.perform(get(root + "/campaigns")).andExpect(status().isUnauthorized());
        for (String role : List.of("user", "admin")) {
            var principal = new UsernamePasswordAuthenticationToken("tester", "", List.of(new SimpleGrantedAuthority("ROLE_"+role)));
            mvc.perform(get(root + "/campaigns").principal(principal)).andExpect(status().isForbidden());
            mvc.perform(post(root + "/campaigns/" + id + "/close").principal(principal)).andExpect(status().isForbidden());
            mvc.perform(get(root + "/campaigns/" + id + "/statistics").principal(principal)).andExpect(status().isForbidden());
        }
        var superUser = new UsernamePasswordAuthenticationToken("manager", "", List.of(new SimpleGrantedAuthority("ROLE_super")));
        mvc.perform(get(root + "/campaigns").principal(superUser)).andExpect(status().isOk()).andExpect(jsonPath("$.code").value(0));
        mvc.perform(get(root + "/active").principal(superUser)).andExpect(status().isForbidden());
        var user = new UsernamePasswordAuthenticationToken("recipient", "", List.of(new SimpleGrantedAuthority("ROLE_user")));
        mvc.perform(get(root + "/active").principal(user)).andExpect(status().isOk());
        verify(campaigns).findFirstByClosedFalseOrderByCreatedAtDesc();
    }
    @Test void transportRequiresTlsAndIgnoresUntrustedForwardingHeaders() throws Exception {
        var request = new MockHttpServletRequest("GET", "/api/v1/privacy-rating/active");
        request.setRemoteAddr("198.51.100.1"); request.addHeader("X-Forwarded-Proto", "https");
        var response = new MockHttpServletResponse(); var reached = new AtomicBoolean();
        new PrivacyTransportFilter(false).doFilter(request, response, (a,b) -> reached.set(true));
        assertEquals(426, response.getStatus()); assertFalse(reached.get());
        request = new MockHttpServletRequest("GET", "/api/v1/privacy-rating/active"); request.setSecure(true);
        response = new MockHttpServletResponse();
        new PrivacyTransportFilter(false).doFilter(request, response, (a,b) -> reached.set(true));
        assertTrue(reached.get()); assertEquals("no-store", response.getHeader("Cache-Control"));
    }
    @Test void localExceptionOnlyAcceptsExplicitLoopback() throws Exception {
        for (String address : List.of("127.0.0.1", "::1", "198.51.100.1")) {
            var request = new MockHttpServletRequest("POST", "/api/v1/privacy-rating/campaigns");
            request.setRemoteAddr(address); var response = new MockHttpServletResponse(); var reached = new AtomicBoolean();
            new PrivacyTransportFilter(true).doFilter(request, response, (a,b) -> reached.set(true));
            assertEquals(!address.equals("198.51.100.1"), reached.get());
        }
    }
}
