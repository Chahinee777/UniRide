package tn.esprit.uniride.booking.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.web.SecurityFilterChain;

import java.util.ArrayList;
import java.util.Collection;
import java.util.Collections;
import java.util.List;
import java.util.Map;

/**
 * OAuth2 Resource Server (Keycloak).
 * - /actuator and Swagger are public
 * - GET  /api/** : role user or admin
 * - POST /api/bookings : role user (for themselves, see BookingService) or admin
 * - other methods: role admin
 * Roles are read from the client roles of the Keycloak client "uniride-service" (resource_access).
 */
@Configuration
@EnableMethodSecurity
public class SecurityConfig {

    @Value("${uniride.security.client-id:uniride-service}")
    private String clientId;

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/actuator/**", "/swagger-ui.html", "/swagger-ui/**",
                        "/v3/api-docs/**", "/api/*/v3/api-docs/**", "/api/*/v3/api-docs").permitAll()
                .requestMatchers("/error").permitAll() // lets the error message reach the user
                .requestMatchers(HttpMethod.GET, "/api/**").hasAnyRole("user", "admin")
                .requestMatchers(HttpMethod.POST, "/api/bookings").hasAnyRole("user", "admin")
                .anyRequest().hasRole("admin")
            )
            .oauth2ResourceServer(oauth2 -> oauth2.jwt(jwt -> jwt.jwtAuthenticationConverter(jwtConverter())));
        return http.build();
    }

    private JwtAuthenticationConverter jwtConverter() {
        JwtAuthenticationConverter converter = new JwtAuthenticationConverter();
        converter.setJwtGrantedAuthoritiesConverter(this::extractAuthorities);
        return converter;
    }

    private Collection<GrantedAuthority> extractAuthorities(Jwt jwt) {
        Map<String, Object> resourceAccess = jwt.getClaim("resource_access");
        if (resourceAccess == null || !(resourceAccess.get(clientId) instanceof Map<?, ?> client)) {
            return Collections.emptyList();
        }
        Object roles = client.get("roles");
        if (!(roles instanceof Collection<?> list)) {
            return Collections.emptyList();
        }
        List<GrantedAuthority> authorities = new ArrayList<>();
        for (Object role : list) {
            authorities.add(new SimpleGrantedAuthority("ROLE_" + role));
        }
        return authorities;
    }
}
