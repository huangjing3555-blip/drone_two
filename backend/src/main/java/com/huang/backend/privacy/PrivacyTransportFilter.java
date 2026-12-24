package com.huang.backend.privacy;

import jakarta.servlet.*;
import jakarta.servlet.http.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import java.io.IOException;

/** TLS is required by default; an explicit loopback-only exception supports local demos. */
@Component
@Order(-200)
public class PrivacyTransportFilter extends OncePerRequestFilter {
    private final boolean allowLocal;
    public PrivacyTransportFilter(@Value("${privacy.allow-insecure-localhost:false}") boolean allowLocal) { this.allowLocal = allowLocal; }
    @Override protected boolean shouldNotFilter(HttpServletRequest request) {
        String path = request.getRequestURI().substring(request.getContextPath().length());
        return !(path.equals("/api/v1/privacy-rating") || path.startsWith("/api/v1/privacy-rating/")) || "OPTIONS".equals(request.getMethod());
    }
    @Override protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String peer = request.getRemoteAddr();
        response.setHeader("Cache-Control", "no-store");
        if (request.isSecure()) response.setHeader("Strict-Transport-Security", "max-age=31536000");
        boolean loopback = "127.0.0.1".equals(peer) || "::1".equals(peer) || "0:0:0:0:0:0:0:1".equals(peer);
        // Do not trust an arbitrary X-Forwarded-Proto header. Configure only a trusted proxy if used.
        if (!request.isSecure() && !(allowLocal && loopback)) {
            response.setStatus(426); response.setContentType("application/json;charset=UTF-8");
            response.getWriter().write("{\"code\":1,\"message\":\"隐私评价需要 HTTPS 安全连接\",\"data\":null}");
            return;
        }
        chain.doFilter(request, response);
    }
}
