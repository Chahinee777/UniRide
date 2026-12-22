package tn.esprit.uniride;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.http.MediaType;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import java.util.List;
import java.util.Map;

import static org.hamcrest.Matchers.hasItem;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.BDDMockito.given;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@ExtendWith(OutputCaptureExtension.class)
class UniRideApplicationTests {

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @MockBean JwtDecoder jwtDecoder;   // replaces Keycloak; the roles are still read by SecurityConfig

    /** Authenticates with a token shaped like Keycloak's, carrying one role of the client "uniride-service". */
    private MockHttpServletRequestBuilder as(String role, MockHttpServletRequestBuilder request) {
        given(jwtDecoder.decode(anyString())).willReturn(Jwt.withTokenValue("token")
                .header("alg", "none").subject(role)
                .claim("resource_access", Map.of("uniride-service", Map.of("roles", List.of(role))))
                .build());
        return request.header("Authorization", "Bearer token").contentType(MediaType.APPLICATION_JSON);
    }

    @ParameterizedTest
    @CsvSource(delimiter = '|', value = {
        "users         | {\"firstName\":\"A\",\"lastName\":\"B\",\"email\":\"a@esprit.tn\"}",
        "rides         | {\"driverId\":1,\"departure\":\"Tunis\",\"destination\":\"Ghazela\",\"departureTime\":\"2026-12-01T08:30:00\",\"availableSeats\":3,\"pricePerSeat\":5.0}",
        "bookings      | {\"rideId\":1,\"passengerId\":1,\"seats\":2}",
        "payments      | {\"bookingId\":1,\"userId\":1,\"amount\":10.0,\"method\":\"CARD\"}",
        "notifications | {\"userId\":1,\"title\":\"T\",\"message\":\"M\",\"seen\":false}",
        "reviews       | {\"rideId\":1,\"reviewerId\":1,\"driverId\":1,\"rating\":5}",
        "complaints    | {\"userId\":1,\"rideId\":1,\"subject\":\"S\",\"description\":\"D\"}"
    })
    void crudAndRoles(String resource, String body) throws Exception {
        String base = "/api/" + resource;

        mvc.perform(get(base)).andExpect(status().isUnauthorized());
        mvc.perform(as("user", post(base)).content(body)).andExpect(status().isForbidden());
        mvc.perform(as("admin", post(base)).content("{}")).andExpect(status().isBadRequest());

        String created = mvc.perform(as("admin", post(base)).content(body))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        long id = json.readTree(created).get("id").asLong();
        String one = base + "/" + id;

        mvc.perform(as("user", get(base))).andExpect(status().isOk()).andExpect(jsonPath("$[*].id").value(hasItem((int) id)));
        mvc.perform(as("user", get(one))).andExpect(status().isOk());
        mvc.perform(as("user", put(one)).content(created)).andExpect(status().isForbidden());
        mvc.perform(as("admin", put(one)).content(created)).andExpect(status().isOk());
        mvc.perform(as("user", delete(one))).andExpect(status().isForbidden());
        mvc.perform(as("admin", delete(one))).andExpect(status().isNoContent());
        mvc.perform(as("user", get(one))).andExpect(status().isNotFound());
    }

    @Test
    void creatingARideNotifies(CapturedOutput output) throws Exception {
        mvc.perform(as("admin", post("/api/rides")).content("""
                {"driverId":1,"departure":"Sousse","destination":"Ariana","departureTime":"2026-12-01T08:30:00",
                 "availableSeats":3,"pricePerSeat":5.0}""")).andExpect(status().isCreated());
        // The listener runs in another thread
        for (int i = 0; i < 50 && !output.getOut().contains("Sousse -> Ariana"); i++) {
            Thread.sleep(100);
        }
        assertTrue(output.getOut().contains("Nouveau trajet disponible : Sousse -> Ariana"));
    }

    @Test
    void healthAndSwaggerArePublic() throws Exception {
        mvc.perform(get("/actuator/health")).andExpect(status().isOk());
        mvc.perform(get("/v3/api-docs")).andExpect(status().isOk());
    }
}
