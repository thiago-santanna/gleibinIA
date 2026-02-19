import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { ApiService } from '../../../core/services/api.service';
import { LlmService } from '../../../core/services/llm.service';
import { ChatMessage, Conversation } from '../models/chat.model';

@Injectable({ providedIn: 'root' })
export class ChatService {
  private readonly api = inject(ApiService);
  private readonly llmService = inject(LlmService);

  readonly conversations = signal<Conversation[]>([]);
  readonly messages = signal<ChatMessage[]>([]);
  readonly currentConversation = signal<Conversation | null>(null);
  readonly isLoading = signal(false);

  get isGenerating() {
    return this.llmService.isGenerating;
  }

  loadConversations(): Observable<Conversation[]> {
    this.isLoading.set(true);
    return this.api.get<Conversation[]>('/chat/conversations').pipe(
      tap({
        next: (conversations) => {
          this.conversations.set(conversations);
          this.isLoading.set(false);
        },
        error: () => this.isLoading.set(false),
      })
    );
  }

  loadMessages(conversationId: string): Observable<ChatMessage[]> {
    this.isLoading.set(true);
    return this.api.get<ChatMessage[]>(`/chat/conversations/${conversationId}/messages`).pipe(
      tap({
        next: (messages) => {
          this.messages.set(messages);
          this.isLoading.set(false);
        },
        error: () => this.isLoading.set(false),
      })
    );
  }

  async sendMessage(message: string, conversationId?: string, projectId?: string): Promise<void> {
    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: message,
      timestamp: new Date().toISOString(),
    };

    this.messages.update((msgs) => [...msgs, userMessage]);

    const assistantMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'assistant',
      content: '',
      timestamp: new Date().toISOString(),
      isStreaming: true,
    };

    this.messages.update((msgs) => [...msgs, assistantMessage]);

    try {
      const fullResponse = await this.llmService.sendMessage(
        conversationId || 'new',
        message,
        (chunk) => {
          this.messages.update((msgs) => {
            const updated = [...msgs];
            const lastMsg = updated[updated.length - 1];
            if (lastMsg.role === 'assistant') {
              updated[updated.length - 1] = {
                ...lastMsg,
                content: lastMsg.content + chunk,
              };
            }
            return updated;
          });
        }
      );

      // Mark streaming complete
      this.messages.update((msgs) => {
        const updated = [...msgs];
        const lastMsg = updated[updated.length - 1];
        if (lastMsg.role === 'assistant') {
          updated[updated.length - 1] = { ...lastMsg, isStreaming: false };
        }
        return updated;
      });
    } catch {
      this.messages.update((msgs) => {
        const updated = [...msgs];
        const lastMsg = updated[updated.length - 1];
        if (lastMsg.role === 'assistant') {
          updated[updated.length - 1] = {
            ...lastMsg,
            content: 'Desculpe, ocorreu um erro ao gerar a resposta. Tente novamente.',
            isStreaming: false,
          };
        }
        return updated;
      });
    }
  }

  cancelGeneration(): void {
    this.llmService.cancelGeneration();
  }

  clearMessages(): void {
    this.messages.set([]);
    this.currentConversation.set(null);
  }

  deleteConversation(id: string): Observable<void> {
    return this.api.delete<void>(`/chat/conversations/${id}`).pipe(
      tap(() => {
        this.conversations.update((convs) => convs.filter((c) => c.id !== id));
      })
    );
  }
}
