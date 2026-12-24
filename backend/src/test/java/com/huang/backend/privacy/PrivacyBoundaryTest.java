package com.huang.backend.privacy;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.validation.Validation;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.nio.file.Path;

import static com.huang.backend.privacy.PrivacyDtos.CreateCampaign;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/** Regression tests written before aligning the 100-character title contract. */
class PrivacyBoundaryTest {
    private CampaignRepository campaigns;
    private PrivacyRatingService service;
    private String modulus;

    @BeforeEach
    void setUp() throws Exception {
        campaigns = mock(CampaignRepository.class);
        service = new PrivacyRatingService(campaigns, mock(PrivateRatingRepository.class));
        modulus = new ObjectMapper().readTree(Path.of("target/privacy-fixture.json").toFile()).get("n").asText();
        when(campaigns.save(any())).thenAnswer(call -> call.getArgument(0));
    }

    @Test
    void acceptsExactlyOneHundredCharactersInService() {
        String title = "评".repeat(100);
        assertEquals(title, service.create(new CreateCampaign(title, modulus, 3)).title());
    }

    @Test
    void acceptsExactlyOneHundredCharactersInRequestValidation() {
        try (var factory = Validation.buildDefaultValidatorFactory()) {
            assertTrue(factory.getValidator().validate(new CreateCampaign("评".repeat(100), modulus, 3)).isEmpty());
        }
    }

    @Test
    void rejectsOverlongAndBlankTitlesWithoutSaving() {
        for (String title : new String[]{"评".repeat(101), "", "   "}) {
            assertThrows(IllegalArgumentException.class, () -> service.create(new CreateCampaign(title, modulus, 3)));
        }
        verify(campaigns, never()).save(any());
    }

    @Test
    void acceptsThresholdEndpointsAndRejectsOutsideValues() {
        assertEquals(3, service.create(new CreateCampaign("测试", modulus, 3)).minimumResponses());
        assertEquals(100, service.create(new CreateCampaign("测试", modulus, 100)).minimumResponses());
        for (int count : new int[]{2, 101}) {
            assertThrows(IllegalArgumentException.class, () -> service.create(new CreateCampaign("测试", modulus, count)));
        }
    }

    @Test
    void trimsValidTitleBeforeSaving() {
        assertEquals("配送评价", service.create(new CreateCampaign(" 配送评价 ", modulus, 3)).title());
    }
}
