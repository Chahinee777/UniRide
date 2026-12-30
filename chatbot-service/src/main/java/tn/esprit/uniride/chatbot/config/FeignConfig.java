package tn.esprit.uniride.chatbot.config;

import feign.RequestInterceptor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;

/** Every Feign call carries the token of the signed-in user, so the other services apply their usual security. */
@Configuration
public class FeignConfig {

    @Bean
    public RequestInterceptor tokenRelay() {
        return request -> {
            if (SecurityContextHolder.getContext().getAuthentication() instanceof JwtAuthenticationToken auth) {
                request.header("Authorization", "Bearer " + auth.getToken().getTokenValue());
            }
        };
    }
}
