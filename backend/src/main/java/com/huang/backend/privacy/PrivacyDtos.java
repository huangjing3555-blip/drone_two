package com.huang.backend.privacy;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public final class PrivacyDtos {
    private PrivacyDtos() {}
    public static final String HEX = "^(0|[1-9a-f][0-9a-f]*)$";
    public record Envelope<T>(int code, String message, T data) {
        public static <T> Envelope<T> ok(T data) { return new Envelope<>(0, null, data); }
    }
    public record CreateCampaign(
            @NotBlank @Size(max = 100) String title,
            @NotBlank @Size(min = 512, max = 512) @Pattern(regexp = HEX) String n,
            @Min(3) @Max(100) int minimumResponses) {}
    public record ProofPart(
            @NotBlank @Size(max = 1024) @Pattern(regexp = HEX) String a,
            @NotBlank @Size(max = 32) @Pattern(regexp = HEX) String e,
            @NotBlank @Size(max = 512) @Pattern(regexp = HEX) String z) {}
    public record EncryptedScore(
            @NotBlank @Size(max = 1024) @Pattern(regexp = HEX) String ciphertext,
            @NotNull @Size(min = 10, max = 10) List<@NotNull @Valid ProofPart> proof) {}
    public record Submission(@NotNull @Valid EncryptedScore speed, @NotNull @Valid EncryptedScore quality) {}
    public record CampaignView(UUID id, String title, String n, String keyFingerprint,
            int minimumResponses, boolean closed, Instant createdAt) {}
    public record ActiveCampaign(CampaignView campaign, String proofContext, boolean submitted) {}
    public record Statistics(CampaignView campaign, long count, boolean available,
            String speedCiphertext, String qualityCiphertext) {}
}
