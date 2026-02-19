package com.tcc.backend.modules.chat;

import com.tcc.backend.common.dto.ApiResponse;
import com.tcc.backend.modules.chat.dto.ChatRequest;
import com.tcc.backend.modules.chat.dto.ConversationResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Flux;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/chat")
@RequiredArgsConstructor
@Tag(name = "Chat", description = "Chat com LLM para auxílio na criação de TCC")
public class ChatController {

    private final ChatService chatService;

    @GetMapping("/conversations")
    @Operation(summary = "Listar conversas do usuário")
    public ResponseEntity<ApiResponse<List<ConversationResponse>>> listConversations() {
        return ResponseEntity.ok(ApiResponse.ok(chatService.getConversations()));
    }

    @GetMapping("/conversations/{id}")
    @Operation(summary = "Obter detalhes de uma conversa")
    public ResponseEntity<ApiResponse<ConversationResponse>> getConversation(
            @PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.ok(chatService.getConversation(id)));
    }

    @PostMapping(value = "/send", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    @Operation(summary = "Enviar mensagem e receber resposta via SSE streaming")
    public Flux<String> sendMessage(@Valid @RequestBody ChatRequest request) {
        return chatService.sendMessage(request);
    }

    @DeleteMapping("/conversations/{id}")
    @Operation(summary = "Excluir conversa")
    public ResponseEntity<ApiResponse<Void>> deleteConversation(@PathVariable UUID id) {
        chatService.deleteConversation(id);
        return ResponseEntity.ok(ApiResponse.ok(null, "Conversa excluída"));
    }
}
