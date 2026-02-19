import { Injectable, inject, signal } from '@angular/core';
import { environment } from '../../../environments/environment';
import { TokenService } from '../auth/token.service';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
}

export interface Conversation {
  id: string;
  projectId?: string;
  title: string;
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
}

@Injectable({ providedIn: 'root' })
export class LlmService {
  private readonly tokenService = inject(TokenService);
  private readonly apiUrl = `${environment.apiUrl}/chat`;

  readonly isGenerating = signal(false);
  readonly currentStreamedText = signal('');

  private abortController: AbortController | null = null;

  async sendMessage(
    conversationId: string,
    message: string,
    onChunk: (chunk: string) => void
  ): Promise<string> {
    this.isGenerating.set(true);
    this.currentStreamedText.set('');
    this.abortController = new AbortController();

    let fullResponse = '';

    try {
      const response = await fetch(`${this.apiUrl}/send`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.tokenService.getAccessToken()}`,
        },
        body: JSON.stringify({ conversationId, message }),
        signal: this.abortController.signal,
      });

      if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`);
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error('No response body');

      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const text = decoder.decode(value, { stream: true });
        const lines = text.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') break;

            try {
              const parsed = JSON.parse(data);
              const chunk = parsed.content || '';
              fullResponse += chunk;
              this.currentStreamedText.set(fullResponse);
              onChunk(chunk);
            } catch {
              // Skip non-JSON lines
            }
          }
        }
      }
    } catch (error: unknown) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        // User cancelled
      } else {
        throw error;
      }
    } finally {
      this.isGenerating.set(false);
      this.abortController = null;
    }

    return fullResponse;
  }

  cancelGeneration(): void {
    this.abortController?.abort();
    this.isGenerating.set(false);
  }
}
