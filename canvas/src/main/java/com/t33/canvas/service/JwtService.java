package com.t33.canvas.service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import java.security.Key;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.function.Function;

/**
 * JwtService is a service that provides methods for generating and validating JSON Web Tokens (JWTs) 
 * for user authentication. It uses the jjwt library to handle JWT operations and is configured with a secret key 
 * and expiration time.
 */
@Service
@Slf4j
public class JwtService {

    @Value("${jwt.secret}")
    private String secretKey;

    @Value("${jwt.experiation}")
    private long jwtExpiration;

    /**
     * Extracts the username (email) from the JWT token.
     * @param token
     * @return the username (email) contained in the token's subject claim
     */
    public String extractUsername(String token) {
        return extractClaim(token, Claims::getSubject);
    }

    /**
     * Extracts a specific claim from the JWT token using a provided claims resolver function.
     * @param <T> the type of the claim to extract
     * @param token the JWT token from which to extract the claim
     * @param claimsResolver a function that resolves the claim from the claims object
     * @return the extracted claim
     */
    public <T> T extractClaim(String token, Function<Claims, T> claimsResolver) {
        final Claims claims = extractAllClaims(token);
        return claimsResolver.apply(claims);
    }

    /**
     * Generates a JWT token for the given user details. It can include extra claims if provided, 
     * and sets the subject to the user's username (email).
     * @param userDetails the user details for which to generate the token
     * @return the generated JWT token as a string
     */
    public String generateToken(UserDetails userDetails) {
        return generateToken(new HashMap<>(), userDetails);
    }

    /**
     * Generates a JWT token with extra claims for the given user details. 
     * It sets the subject to the user's username (email)
     * @param extraClaims the extra claims to include in the token
     * @param userDetails the user details for which to generate the token
     * @return the generated JWT token as a string
     */
    public String generateToken(Map<String, Object> extraClaims, UserDetails userDetails) {
        log.info("Generating JWT token for user: {}", userDetails.getUsername());
        return Jwts
                .builder()
                .setClaims(extraClaims)
                .setSubject(userDetails.getUsername())
                .setIssuedAt(new Date(System.currentTimeMillis()))
                .setExpiration(new Date(System.currentTimeMillis() + jwtExpiration))
                .signWith(getSignInKey(), SignatureAlgorithm.HS256) // Use the signing key and specify the algorithm
                .compact();
    }

    /**
     * Validates the JWT token by checking if the username extracted from the token matches the username
     * in the provided user details,
     * @param token the JWT token to validate
     * @param userDetails the user details to compare against the token's subject
     * @return true if the token is valid and the username matches, false otherwise
     */
    public boolean isTokenValid(String token, UserDetails userDetails) {
        final String username = extractUsername(token);
        log.info("Validating token for user: {}", username);
        return (username.equals(userDetails.getUsername())) && !isTokenExpired(token);
    }

    /**
     * Checks if the JWT token has expired by comparing the expiration date extracted from the token with the current date.
     * @param token the JWT token to check for expiration
     * @return true if the token has expired, false otherwise
     */
    private boolean isTokenExpired(String token) {
        return extractExpiration(token).before(new Date());
    }

    /**
     * Extracts the expiration date from the JWT token.
     * @param token the JWT token from which to extract the expiration date
     * @return the expiration date contained in the token's expiration claim
     */
    private Date extractExpiration(String token) {
        return extractClaim(token, Claims::getExpiration);
    }

    /**
     * Extracts all claims from the JWT token by parsing it with the signing key. 
     * This method is used internally to retrieve claims for validation and extraction purposes.
     * @param token the JWT token from which to extract claims
     * @return the claims contained in the token
     */
    private Claims extractAllClaims(String token) {
        return Jwts
                .parserBuilder()
                .setSigningKey(getSignInKey())
                .build()
                .parseClaimsJws(token)
                .getBody();
    }

    /**
     * Generates the signing key for JWT operations by decoding the secret key from Base64 and creating an HMAC SHA key.
     * @return the signing key used for JWT signing and validation
     */
    private Key getSignInKey() {
        byte[] keyBytes = Decoders.BASE64.decode(secretKey);
        return Keys.hmacShaKeyFor(keyBytes);
    }
}
