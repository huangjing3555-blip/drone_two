package com.huang.backend.privacy;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.EnableAutoConfiguration;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.test.context.ContextConfiguration;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;
import java.util.concurrent.*;
import static org.junit.jupiter.api.Assertions.*;

/** Real JPA/H2 tests; the production PostgreSQL migration is validated separately. */
@DataJpaTest(properties = {
        "spring.flyway.enabled=false", "spring.jpa.hibernate.ddl-auto=create-drop",
        "spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.H2Dialect", "spring.jpa.show-sql=false"})
@ContextConfiguration(classes = PrivacyPersistenceTest.Config.class)
class PrivacyPersistenceTest {
    @Configuration
    @EnableAutoConfiguration
    @EntityScan(basePackageClasses = PrivacyCampaign.class)
    @EnableJpaRepositories(basePackageClasses = CampaignRepository.class)
    static class Config {}
    @Autowired CampaignRepository campaigns;
    @Autowired PrivateRatingRepository ratings;
    @Autowired PlatformTransactionManager transactions;

    @Test void uniqueVoterConstraintAndCiphertextRoundTrip() {
        var campaign = campaigns.saveAndFlush(new PrivacyCampaign("持久化测试", "f".repeat(512), 3));
        var row = ratings.saveAndFlush(new PrivateRating(campaign.id, "a".repeat(64), "abc", "def"));
        assertEquals("abc", ratings.findById(row.id).orElseThrow().speed);
        assertEquals(1, ratings.countByCampaignId(campaign.id));
        assertThrows(org.springframework.dao.DataIntegrityViolationException.class,
                () -> ratings.saveAndFlush(new PrivateRating(campaign.id, "a".repeat(64), "abd", "dee")));
    }

    @Test
    @Transactional(propagation = Propagation.NOT_SUPPORTED)
    void closeWaitsForSubmissionLockAndPersistsClosedState() throws Exception {
        var tx = new TransactionTemplate(transactions);
        var campaign = tx.execute(status -> campaigns.saveAndFlush(new PrivacyCampaign("并发测试", "e".repeat(512), 3)));
        assertNotNull(campaign);
        var locked = new CountDownLatch(1); var release = new CountDownLatch(1); var closing = new CountDownLatch(1);
        ExecutorService executor = Executors.newFixedThreadPool(2);
        try {
            Future<?> submit = executor.submit(() -> tx.executeWithoutResult(status -> {
                assertFalse(campaigns.lockById(campaign.id).orElseThrow().closed);
                locked.countDown();
                try { assertTrue(release.await(5, TimeUnit.SECONDS)); }
                catch (InterruptedException e) { throw new RuntimeException(e); }
                ratings.saveAndFlush(new PrivateRating(campaign.id, "b".repeat(64), "123", "456"));
            }));
            assertTrue(locked.await(5, TimeUnit.SECONDS));
            Future<?> close = executor.submit(() -> tx.executeWithoutResult(status -> {
                closing.countDown();
                var value = campaigns.lockById(campaign.id).orElseThrow();
                value.closed = true; campaigns.saveAndFlush(value);
            }));
            assertTrue(closing.await(5, TimeUnit.SECONDS));
            assertThrows(TimeoutException.class, () -> close.get(150, TimeUnit.MILLISECONDS));
            release.countDown(); submit.get(5, TimeUnit.SECONDS); close.get(5, TimeUnit.SECONDS);
            assertTrue(campaigns.findById(campaign.id).orElseThrow().closed);
            assertEquals(1, ratings.countByCampaignId(campaign.id));
        } finally { release.countDown(); executor.shutdownNow(); }
    }
}
