package dev.ekart.payment;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Clock;
import java.util.HexFormat;
import java.util.Map;
import java.util.stream.Collectors;
import java.util.Arrays;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

/**
 * `ekart-signature: t=<unix seconds>,v1=<hex HMAC-SHA256 of "t.body">`, the
 * same scheme as the storefront's mock (src/mock/signature.ts). The signed
 * timestamp limits replays to five minutes; the comparison is constant-time.
 */
public final class WebhookSignature {
    public static final String HEADER = "ekart-signature";
    static final long TOLERANCE_SECONDS = 300;

    public enum Result { OK, MISSING, MALFORMED, EXPIRED, MISMATCH }

    private final byte[] secret;
    private final Clock clock;

    public WebhookSignature(String secret, Clock clock) {
        this.secret = secret.getBytes(StandardCharsets.UTF_8);
        this.clock = clock;
    }

    public String sign(String rawBody) {
        long t = clock.instant().getEpochSecond();
        return "t=" + t + ",v1=" + HexFormat.of().formatHex(hmac(t + "." + rawBody));
    }

    public Result verify(String rawBody, String header) {
        if (header == null || header.isBlank()) return Result.MISSING;
        Map<String, String> parts = Arrays.stream(header.split(","))
                .map(p -> p.split("=", 2)).filter(p -> p.length == 2)
                .collect(Collectors.toMap(p -> p[0].trim(), p -> p[1].trim(), (a, b) -> a));
        long t;
        byte[] given;
        try {
            t = Long.parseLong(parts.getOrDefault("t", ""));
            given = HexFormat.of().parseHex(parts.getOrDefault("v1", ""));
        } catch (IllegalArgumentException e) {
            return Result.MALFORMED;
        }
        if (given.length != 32) return Result.MALFORMED;
        if (Math.abs(clock.instant().getEpochSecond() - t) > TOLERANCE_SECONDS) return Result.EXPIRED;
        return MessageDigest.isEqual(hmac(t + "." + rawBody), given) ? Result.OK : Result.MISMATCH;
    }

    private byte[] hmac(String data) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret, "HmacSHA256"));
            return mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
        } catch (java.security.GeneralSecurityException e) {
            throw new IllegalStateException(e);
        }
    }
}
