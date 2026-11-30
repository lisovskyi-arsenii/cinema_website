package com.lisovskyi.backend.shared.security.jwt;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.JwtParser;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.time.Duration;
import java.time.Instant;
import java.util.Date;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Service
public class JwtService {

    private static final String TYPE_CLAIM = "type";
    private static final String ACCESS_TYPE = "access";
    private static final String REFRESH_TYPE = "refresh";

    private final SecretKey signingKey;
    private final JwtParser jwtParser;
    private final Duration accessExpiration;
    private final Duration refreshExpiration;

    public JwtService(
            @Value("${app.jwt.signing-key}") String secretKeyBase64,
            @Value("${app.jwt.access-expiration:15m}") Duration accessExpiration,
            @Value("${app.jwt.refresh-expiration:7d}") Duration refreshExpiration
    ) {
        this.signingKey = Keys.hmacShaKeyFor(Decoders.BASE64.decode(secretKeyBase64));
        this.jwtParser = Jwts.parser()
                .verifyWith(this.signingKey)
                .build();
        this.accessExpiration = accessExpiration;
        this.refreshExpiration = refreshExpiration;
    }

    public String generateAccessToken(UserDetails userDetails) {
        return generateToken(Map.of(TYPE_CLAIM, ACCESS_TYPE), userDetails.getUsername(), accessExpiration);
    }

    public String generateRefreshToken(UserDetails userDetails) {
        return generateToken(
                Map.of(TYPE_CLAIM, REFRESH_TYPE, "jti", UUID.randomUUID().toString()),
                userDetails.getUsername(),
                refreshExpiration
        );
    }

    public Optional<String> extractAccessSubject(String token) {
        return extractSubject(token, ACCESS_TYPE);
    }

    public Optional<String> extractRefreshSubject(String token) {
        return extractSubject(token, REFRESH_TYPE);
    }

    private String generateToken(Map<String, Object> extraClaims, String subject, Duration ttl) {
        Instant now = Instant.now();
        return Jwts.builder()
                .claims(extraClaims)
                .subject(subject)
                .issuedAt(Date.from(now))
                .expiration(Date.from(now.plus(ttl)))
                .signWith(signingKey, Jwts.SIG.HS256)
                .compact();
    }

    private Optional<String> extractSubject(String token, String expectedType) {
        try {
            Claims claims = jwtParser.parseSignedClaims(token).getPayload();
            return expectedType.equals(claims.get(TYPE_CLAIM, String.class))
                    ? Optional.ofNullable(claims.getSubject())
                    : Optional.empty();
        } catch (JwtException | IllegalArgumentException _) {
            return Optional.empty();
        }
    }
}
