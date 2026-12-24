package com.huang.backend.privacy;

import jakarta.validation.Valid;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.*;
import org.springframework.security.core.Authentication;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.*;
import static com.huang.backend.privacy.PrivacyDtos.*;

@RestController
@RequestMapping("/api/v1/privacy-rating")
public class PrivacyRatingController {
    private final PrivacyRatingService service;
    public PrivacyRatingController(PrivacyRatingService service) { this.service = service; }
    @PostMapping("/campaigns")
    public Envelope<CampaignView> create(@Valid @RequestBody CreateCampaign input, Authentication auth) {
        require(auth, "super"); return Envelope.ok(service.create(input));
    }
    @GetMapping("/campaigns")
    public Envelope<List<CampaignView>> list(Authentication auth) {
        require(auth, "super"); return Envelope.ok(service.list());
    }
    @GetMapping("/active")
    public Envelope<ActiveCampaign> active(Authentication auth) {
        require(auth, "user"); return Envelope.ok(service.active(auth.getName()));
    }
    @PostMapping("/campaigns/{id}/ratings")
    public Envelope<Void> submit(@PathVariable UUID id, @Valid @RequestBody Submission input, Authentication auth) {
        require(auth, "user"); service.submit(id, auth.getName(), input); return Envelope.ok(null);
    }
    @PostMapping("/campaigns/{id}/close")
    public Envelope<CampaignView> close(@PathVariable UUID id, Authentication auth) {
        require(auth, "super"); return Envelope.ok(service.close(id));
    }
    @GetMapping("/campaigns/{id}/statistics")
    public Envelope<Statistics> statistics(@PathVariable UUID id, Authentication auth) {
        require(auth, "super"); return Envelope.ok(service.statistics(id));
    }
    // Match the actual lowercase role codes in DataInitializer, not English role names.
    private void require(Authentication auth, String role) {
        if (auth == null || !auth.isAuthenticated() || auth instanceof AnonymousAuthenticationToken)
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "请先登录");
        if (auth.getAuthorities().stream().noneMatch(a -> a.getAuthority().equals("ROLE_" + role)))
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "当前角色无权进行此操作");
    }
    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Envelope<Void>> status(ResponseStatusException exception) {
        return ResponseEntity.status(exception.getStatusCode()).body(new Envelope<>(1, exception.getReason(), null));
    }
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Envelope<Void>> invalid(IllegalArgumentException exception) {
        return ResponseEntity.badRequest().body(new Envelope<>(1, exception.getMessage(), null));
    }
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<Envelope<Void>> conflict(DataIntegrityViolationException exception) {
        return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(new Envelope<>(1, "数据已发生变化，请刷新批次后重试", null));
    }
}
