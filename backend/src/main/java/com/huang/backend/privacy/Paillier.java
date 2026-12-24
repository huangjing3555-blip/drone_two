package com.huang.backend.privacy;

import java.math.BigInteger;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Arrays;
import java.util.List;
import static java.math.BigInteger.ONE;
import static com.huang.backend.privacy.PrivacyDtos.*;

/** Public-key operations only. The application never receives a Paillier private key. */
public final class Paillier {
    private static final BigInteger CHALLENGE = ONE.shiftLeft(128);
    private static final String DOMAIN = "drone-two/paillier-rating/v1";
    private Paillier() {}

    public static BigInteger parse(String value, int maxLength) {
        if (value == null || value.length() > maxLength || !value.matches(HEX))
            throw new IllegalArgumentException("密文或公钥格式不正确");
        return new BigInteger(value, 16);
    }

    public static BigInteger modulus(String value) {
        BigInteger n = parse(value, 512);
        if (n.bitLength() != 2048 || !n.testBit(0) || n.isProbablePrime(64))
            throw new IllegalArgumentException("需要 2048 位 Paillier 合数公钥");
        for (int prime : new int[]{3,5,7,11,13,17,19,23,29,31,37,41,43,47})
            if (n.mod(BigInteger.valueOf(prime)).signum() == 0)
                throw new IllegalArgumentException("公钥参数不合法");
        return n;
    }

    private static void unit(BigInteger value, BigInteger n) {
        if (value.signum() <= 0 || value.compareTo(n) >= 0 || !value.gcd(n).equals(ONE))
            throw new IllegalArgumentException("密文或证明参数不合法");
    }

    public static void verify(BigInteger n, EncryptedScore score, String context) {
        if (score == null || score.proof() == null || score.proof().size() != 10)
            throw new IllegalArgumentException("评分有效性证明不完整");
        BigInteger n2 = n.multiply(n), g = n.add(ONE);
        BigInteger c = parse(score.ciphertext(), 1024);
        unit(c, n2);
        BigInteger sum = BigInteger.ZERO;
        StringBuilder transcript = new StringBuilder(DOMAIN).append('\n').append(n.toString(16))
                .append('\n').append(context).append('\n').append(score.ciphertext());
        for (int j = 0; j < 10; j++) {
            ProofPart part = score.proof().get(j);
            if (part == null) throw new IllegalArgumentException("评分证明不完整");
            BigInteger a = parse(part.a(), 1024), z = parse(part.z(), 512), e = parse(part.e(), 32);
            unit(a, n2); unit(z, n);
            BigInteger y = c.multiply(g.modPow(BigInteger.valueOf(j + 1), n2).modInverse(n2)).mod(n2);
            if (!z.modPow(n, n2).equals(a.multiply(y.modPow(e, n2)).mod(n2)))
                throw new IllegalArgumentException("评分有效性证明校验失败");
            sum = sum.add(e).mod(CHALLENGE);
            transcript.append('\n').append(part.a());
        }
        BigInteger expected = new BigInteger(1, Arrays.copyOf(digest(transcript.toString()), 16));
        if (!sum.equals(expected)) throw new IllegalArgumentException("评分证明与当前用户或批次不匹配");
    }

    public static String aggregate(BigInteger n, List<String> ciphertexts) {
        BigInteger n2 = n.multiply(n), total = ONE;
        for (String text : ciphertexts) {
            BigInteger c = parse(text, 1024); unit(c, n2);
            total = total.multiply(c).mod(n2);
        }
        return total.toString(16);
    }

    public static String fingerprint(String n) { return java.util.HexFormat.of().formatHex(digest("paillier:v1:" + n)); }
    public static String voterHash(String campaign, String username) {
        return java.util.HexFormat.of().formatHex(digest(campaign + "\0" + username));
    }
    private static byte[] digest(String value) {
        try { return MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.UTF_8)); }
        catch (NoSuchAlgorithmException e) { throw new IllegalStateException(e); }
    }
}
