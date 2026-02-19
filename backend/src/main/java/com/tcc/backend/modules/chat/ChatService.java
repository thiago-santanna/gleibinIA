package com.tcc.backend.modules.chat;

import com.tcc.backend.common.exception.ResourceNotFoundException;
import com.tcc.backend.modules.chat.dto.ChatRequest;
import com.tcc.backend.modules.chat.dto.ConversationResponse;
import com.tcc.backend.modules.project.Project;
import com.tcc.backend.modules.project.ProjectRepository;
import com.tcc.backend.modules.user.User;
import com.tcc.backend.security.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import reactor.core.publisher.Flux;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ChatService {

    private final ConversationRepository conversationRepository;
    private final ChatMessageRepository chatMessageRepository;
    private final LlmService llmService;
    private final ProjectRepository projectRepository;
    private final SecurityUtils securityUtils;

    public List<ConversationResponse> getConversations() {
        User user = securityUtils.getCurrentUser();
        return conversationRepository.findByUserIdOrderByUpdatedAtDesc(user.getId())
                .stream().map(this::toResponse).toList();
    }

    public ConversationResponse getConversation(UUID id) {
        Conversation conversation = conversationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Conversa", "id", id));
        return toResponse(conversation);
    }

    @Transactional
    public Flux<String> sendMessage(ChatRequest request) {
        User user = securityUtils.getCurrentUser();
        Conversation conversation;

        if (request.getConversationId() != null) {
            conversation = conversationRepository.findById(request.getConversationId())
                    .orElseThrow(() -> new ResourceNotFoundException("Conversa", "id", request.getConversationId()));
        } else {
            Conversation.ConversationBuilder builder = Conversation.builder()
                    .user(user)
                    .title(request.getMessage().substring(0, Math.min(100, request.getMessage().length())));

            if (request.getProjectId() != null) {
                Project project = projectRepository.findById(request.getProjectId())
                        .orElse(null);
                builder.project(project);
            }

            conversation = conversationRepository.save(builder.build());
        }

        // Save user message
        ChatMessage userMessage = ChatMessage.builder()
                .conversation(conversation)
                .role("user")
                .content(request.getMessage())
                .build();
        chatMessageRepository.save(userMessage);

        // Build message history for LLM
        List<Map<String, String>> llmMessages = new ArrayList<>();
        llmMessages.add(Map.of("role", "system", "content", getSystemPrompt(conversation)));
        for (ChatMessage msg : conversation.getMessages()) {
            llmMessages.add(Map.of("role", msg.getRole(), "content", msg.getContent()));
        }
        llmMessages.add(Map.of("role", "user", "content", request.getMessage()));

        StringBuilder fullResponse = new StringBuilder();

        return llmService.streamChat(llmMessages)
                .doOnNext(fullResponse::append)
                .doOnComplete(() -> {
                    ChatMessage assistantMessage = ChatMessage.builder()
                            .conversation(conversation)
                            .role("assistant")
                            .content(fullResponse.toString())
                            .build();
                    chatMessageRepository.save(assistantMessage);
                });
    }

    @Transactional
    public void deleteConversation(UUID id) {
        Conversation conversation = conversationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Conversa", "id", id));
        conversationRepository.delete(conversation);
    }

    private String getSystemPrompt(Conversation conversation) {
        return """
                Você é um assistente especializado em ajudar estudantes universitários brasileiros \
                a criar seus Trabalhos de Conclusão de Curso (TCC). \
                Você deve fornecer orientação sobre estrutura, conteúdo, formatação ABNT, \
                referências bibliográficas e metodologia de pesquisa. \
                Responda sempre em português brasileiro de forma clara e acadêmica.""";
    }

    private ConversationResponse toResponse(Conversation conversation) {
        return ConversationResponse.builder()
                .id(conversation.getId())
                .title(conversation.getTitle())
                .projectId(conversation.getProject() != null ? conversation.getProject().getId() : null)
                .messages(conversation.getMessages().stream()
                        .map(m -> ConversationResponse.MessageResponse.builder()
                                .id(m.getId())
                                .role(m.getRole())
                                .content(m.getContent())
                                .createdAt(m.getCreatedAt())
                                .build())
                        .toList())
                .createdAt(conversation.getCreatedAt())
                .updatedAt(conversation.getUpdatedAt())
                .build();
    }
}
