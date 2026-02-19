package com.tcc.backend.modules.chat;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Flux;

import java.util.List;
import java.util.Map;

@Service
@Slf4j
public class LlmService {

    private final WebClient webClient;
    private final String model;

    public LlmService(
            @Value("${app.llm.api-url}") String apiUrl,
            @Value("${app.llm.api-key}") String apiKey,
            @Value("${app.llm.model}") String model) {
        this.model = model;
        this.webClient = WebClient.builder()
                .baseUrl(apiUrl)
                .defaultHeader("Authorization", "Bearer " + apiKey)
                .defaultHeader("Content-Type", "application/json")
                .build();
    }

    public Flux<String> streamChat(List<Map<String, String>> messages) {
        Map<String, Object> body = Map.of(
                "model", model,
                "messages", messages,
                "stream", true
        );

        return webClient.post()
                .uri("/chat/completions")
                .bodyValue(body)
                .retrieve()
                .bodyToFlux(String.class)
                .filter(data -> !data.equals("[DONE]"))
                .map(this::extractContent)
                .filter(content -> !content.isEmpty());
    }

    public String chat(List<Map<String, String>> messages) {
        Map<String, Object> body = Map.of(
                "model", model,
                "messages", messages,
                "stream", false
        );

        Map<?, ?> response = webClient.post()
                .uri("/chat/completions")
                .bodyValue(body)
                .retrieve()
                .bodyToMono(Map.class)
                .block();

        if (response != null) {
            List<?> choices = (List<?>) response.get("choices");
            if (choices != null && !choices.isEmpty()) {
                Map<?, ?> choice = (Map<?, ?>) choices.get(0);
                Map<?, ?> message = (Map<?, ?>) choice.get("message");
                return (String) message.get("content");
            }
        }
        return "Desculpe, não consegui gerar uma resposta.";
    }

    @SuppressWarnings("unchecked")
    private String extractContent(String data) {
        try {
            // Simple JSON parsing for SSE data
            if (data.contains("\"delta\"")) {
                int contentStart = data.indexOf("\"content\":\"");
                if (contentStart >= 0) {
                    contentStart += 11;
                    int contentEnd = data.indexOf("\"", contentStart);
                    return data.substring(contentStart, contentEnd);
                }
            }
        } catch (Exception e) {
            log.debug("Error parsing SSE chunk: {}", e.getMessage());
        }
        return "";
    }
}
