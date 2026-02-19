package com.tcc.backend.modules.chat.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.util.UUID;

@Data
public class ChatRequest {
    @NotBlank(message = "Mensagem é obrigatória")
    private String message;

    private UUID conversationId;
    private UUID projectId;
}
