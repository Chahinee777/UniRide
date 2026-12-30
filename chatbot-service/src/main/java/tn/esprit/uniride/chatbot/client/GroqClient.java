package tn.esprit.uniride.chatbot.client;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;
import tn.esprit.uniride.chatbot.dto.GroqMessage;

import java.time.Duration;
import java.util.List;
import java.util.Map;

/** Calls Groq: POST /chat/completions (https://console.groq.com/docs/api-reference#chat-create). */
@Component
public class GroqClient {

    private final RestClient restClient;
    private final String apiKey;
    private final String model;

    public GroqClient(RestClient.Builder builder,
                      @Value("${groq.api.url}") String url,
                      @Value("${groq.api.key}") String apiKey,
                      @Value("${groq.model}") String model) {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofSeconds(5));
        factory.setReadTimeout(Duration.ofSeconds(30));
        this.restClient = builder.baseUrl(url).requestFactory(factory).build();
        this.apiKey = apiKey;
        this.model = model;
    }

    public GroqMessage chat(List<GroqMessage> messages, List<Map<String, Object>> tools) {
        if (apiKey.isBlank()) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "The chatbot has no Groq key: set GROQ_API_KEY in .env");
        }
        try {
            GroqResponse response = restClient.post()
                    .uri("/chat/completions")
                    .headers(h -> h.setBearerAuth(apiKey))
                    .body(Map.of(
                            "model", model,
                            "messages", messages,
                            "tools", tools,
                            "temperature", 0.2,
                            "max_completion_tokens", 1500))
                    .retrieve()
                    .body(GroqResponse.class);
            return response.choices().get(0).message();
        } catch (HttpClientErrorException.TooManyRequests e) {
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS,
                    "Too many questions for the free Groq plan, try again in a minute");
        } catch (RestClientException e) {
            System.out.println("Groq error: " + e.getMessage());
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "The AI service (Groq) did not answer correctly");
        }
    }

    record GroqResponse(List<Choice> choices) {
    }

    record Choice(GroqMessage message) {
    }
}
