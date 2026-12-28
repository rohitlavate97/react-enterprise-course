package dev.ekart.security;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;

/** Issues short-lived access tokens (HS256 JWTs) with the user's permissions as a claim. */
@Service
public class TokenService {
    private final JwtEncoder encoder;
    private final EkartProperties properties;

    public TokenService(JwtEncoder encoder, EkartProperties properties) {
        this.encoder = encoder;
        this.properties = properties;
    }

    public String issue(UUID userId, String name, String email, List<String> permissions) {
        Instant now = Instant.now();
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer("my-ekart")
                .subject(userId.toString())
                .issuedAt(now)
                .expiresAt(now.plus(properties.jwt().ttl()))
                .claim("name", name)
                .claim("email", email)
                .claim("permissions", permissions)
                .build();
        return encoder.encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims)).getTokenValue();
    }

    public long ttlSeconds() {
        return properties.jwt().ttl().toSeconds();
    }
}
