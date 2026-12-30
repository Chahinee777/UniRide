package tn.esprit.uniride.notification.config;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import io.swagger.v3.oas.annotations.info.Info;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.security.SecurityScheme;
import io.swagger.v3.oas.annotations.servers.Server;
import org.springframework.context.annotation.Configuration;

/**
 * General information of the Swagger page.
 * - bearerAuth adds the "Authorize" button: paste a Keycloak token there, it is sent with every "Try it out"
 * - the server "/" means "the address where the page is open": through the Gateway, the calls go to the Gateway
 */
@Configuration
@OpenAPIDefinition(
        info = @Info(title = "UniRide - Notification service", version = "2.0", description = "Messages sent to the users"),
        servers = @Server(url = "/", description = "Current address (the Gateway)"),
        security = @SecurityRequirement(name = "bearerAuth"))
@SecurityScheme(name = "bearerAuth", type = SecuritySchemeType.HTTP, scheme = "bearer", bearerFormat = "JWT",
        description = "Keycloak access token (without the word Bearer)")
public class OpenApiConfig {
}
