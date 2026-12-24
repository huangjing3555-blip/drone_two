package com.huang.backend.privacy;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.SpringBootConfiguration;
import org.springframework.boot.autoconfigure.EnableAutoConfiguration;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.http.*;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;

import java.nio.file.Path;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

/** Real HTTP -> Spring Security -> Controller -> Service -> JPA -> H2.
 * Basic authentication is an isolated test adapter, not a replacement for project JWT.
 */
@SpringBootTest(classes = PrivacyHttpIntegrationTest.Config.class,
        webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT,
        properties = {"spring.datasource.url=jdbc:h2:mem:privacy_http;DB_CLOSE_DELAY=-1",
                "spring.datasource.driver-class-name=org.h2.Driver", "spring.datasource.username=sa",
                "spring.datasource.password=", "spring.jpa.hibernate.ddl-auto=create-drop",
                "spring.jpa.database-platform=org.hibernate.dialect.H2Dialect",
                "spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.H2Dialect",
                "spring.flyway.enabled=false", "spring.jpa.show-sql=false"})
class PrivacyHttpIntegrationTest {
    private static final String ROOT = "/api/v1/privacy-rating";
    @SpringBootConfiguration
    @EnableAutoConfiguration
    @EntityScan(basePackageClasses = PrivacyCampaign.class)
    @EnableJpaRepositories(basePackageClasses = CampaignRepository.class)
    @Import({PrivacyRatingController.class, PrivacyRatingService.class})
    static class Config {
        @Bean
        SecurityFilterChain security(HttpSecurity http) throws Exception {
            return http.csrf(csrf -> csrf.disable())
                    .authorizeHttpRequests(auth -> auth.anyRequest().authenticated())
                    .httpBasic(Customizer.withDefaults()).build();
        }
        @Bean
        InMemoryUserDetailsManager users() {
            var users = new InMemoryUserDetailsManager();
            users.createUser(User.withUsername("manager").password("{noop}integration-only").roles("super").build());
            users.createUser(User.withUsername("pilot").password("{noop}integration-only").roles("admin").build());
            for (int i = 0; i < 3; i++) {
                users.createUser(User.withUsername("privacy-user-" + i).password("{noop}integration-only").roles("user").build());
            }
            return users;
        }
        @Bean
        PrivacyTransportFilter transport() { return new PrivacyTransportFilter(true); }
    }

    @Autowired TestRestTemplate http;
    @Autowired CampaignRepository campaigns;
    @Autowired PrivateRatingRepository ratings;
    @Autowired ObjectMapper mapper;
    private JsonNode fixture;
    private UUID id;

    @BeforeEach
    void seedPublicFixture() throws Exception {
        ratings.deleteAll();
        campaigns.deleteAll();
        fixture = mapper.readTree(Path.of("target/privacy-fixture.json").toFile());
        id = UUID.fromString(fixture.get("campaign").asText());
        var campaign = new PrivacyCampaign("HTTP集成测试", fixture.get("n").asText(), 3);
        campaign.id = id;
        campaigns.saveAndFlush(campaign);
    }

    private ResponseEntity<JsonNode> request(String user, HttpMethod method, String path, Object body) {
        var client = user == null ? http : http.withBasicAuth(user, "integration-only");
        return client.exchange(ROOT + path, method, new HttpEntity<>(body), JsonNode.class);
    }

    private JsonNode submission(int index) {
        JsonNode sample = fixture.get("samples").get(index);
        var body = mapper.createObjectNode();
        body.set("speed", sample.get("speed"));
        body.set("quality", sample.get("quality"));
        return body;
    }

    @Test
    void threeUsersSubmitCloseAndReadMatchingCiphertextAggregateOverHttp() {
        var active = request("privacy-user-0", HttpMethod.GET, "/active", null);
        assertEquals(200, active.getStatusCode().value());
        assertEquals(fixture.get("samples").get(0).get("context").asText(), active.getBody().at("/data/proofContext").asText());
        for (int i = 0; i < 3; i++) {
            assertEquals(200, request("privacy-user-" + i, HttpMethod.POST, "/campaigns/" + id + "/ratings", submission(i)).getStatusCode().value());
        }
        assertEquals(3, ratings.countByCampaignId(id));
        var openStats = request("manager", HttpMethod.GET, "/campaigns/" + id + "/statistics", null);
        assertFalse(openStats.getBody().at("/data/available").asBoolean());
        assertTrue(openStats.getBody().at("/data/speedCiphertext").isNull());
        assertEquals(409, request("privacy-user-0", HttpMethod.POST, "/campaigns/" + id + "/ratings", submission(0)).getStatusCode().value());
        assertEquals(200, request("manager", HttpMethod.POST, "/campaigns/" + id + "/close", null).getStatusCode().value());
        var stats = request("manager", HttpMethod.GET, "/campaigns/" + id + "/statistics", null).getBody().get("data");
        assertTrue(stats.get("available").asBoolean());
        assertEquals(3, stats.get("count").asInt());
        assertEquals(fixture.get("speedCiphertext").asText(), stats.get("speedCiphertext").asText());
        assertEquals(fixture.get("qualityCiphertext").asText(), stats.get("qualityCiphertext").asText());
        assertEquals(409, request("privacy-user-1", HttpMethod.POST, "/campaigns/" + id + "/ratings", submission(1)).getStatusCode().value());
    }

    @Test
    void authenticationRolesAndInvalidProofPreventWrites() {
        assertEquals(401, request(null, HttpMethod.GET, "/campaigns", null).getStatusCode().value());
        assertEquals(403, request("pilot", HttpMethod.GET, "/campaigns", null).getStatusCode().value());
        assertEquals(403, request("privacy-user-0", HttpMethod.POST, "/campaigns/" + id + "/close", null).getStatusCode().value());
        assertEquals(400, request("privacy-user-1", HttpMethod.POST, "/campaigns/" + id + "/ratings", submission(0)).getStatusCode().value());
        assertEquals(0, ratings.countByCampaignId(id));
    }

    @Test
    void belowThresholdAndClosedBatchNeverReturnAggregates() {
        assertEquals(200, request("privacy-user-0", HttpMethod.POST, "/campaigns/" + id + "/ratings", submission(0)).getStatusCode().value());
        assertEquals(200, request("manager", HttpMethod.POST, "/campaigns/" + id + "/close", null).getStatusCode().value());
        var stats = request("manager", HttpMethod.GET, "/campaigns/" + id + "/statistics", null).getBody().get("data");
        assertFalse(stats.get("available").asBoolean());
        assertTrue(stats.get("speedCiphertext").isNull());
        assertEquals(409, request("privacy-user-1", HttpMethod.POST, "/campaigns/" + id + "/ratings", submission(1)).getStatusCode().value());
    }

    @Test
    void createsOneHundredCharacterCampaignThroughDtoAndDatabase() {
        request("manager", HttpMethod.POST, "/campaigns/" + id + "/close", null);
        var input = new PrivacyDtos.CreateCampaign("评".repeat(100), fixture.get("n").asText(), 3);
        var response = request("manager", HttpMethod.POST, "/campaigns", input);
        assertEquals(200, response.getStatusCode().value());
        UUID created = UUID.fromString(response.getBody().at("/data/id").asText());
        assertEquals(100, campaigns.findById(created).orElseThrow().title.length());
        assertEquals(409, request("manager", HttpMethod.POST, "/campaigns", input).getStatusCode().value());
    }
}
