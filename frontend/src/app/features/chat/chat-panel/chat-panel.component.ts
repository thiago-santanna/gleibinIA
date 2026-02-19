import { Component, ElementRef, inject, OnInit, signal, viewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ChatMessageComponent } from '../chat-message/chat-message.component';
import { ChatInputComponent } from '../chat-input/chat-input.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { ChatService } from '../services/chat.service';

@Component({
  selector: 'app-chat-panel',
  standalone: true,
  imports: [
    MatButtonModule,
    MatIconModule,
    ChatMessageComponent,
    ChatInputComponent,
    LoadingSpinnerComponent,
  ],
  template: `
    <div class="chat-panel">
      <div class="chat-panel__header">
        <div class="chat-panel__title">
          <mat-icon>smart_toy</mat-icon>
          <h2>Chat com IA</h2>
        </div>
        @if (chatService.isGenerating()) {
          <button mat-stroked-button color="warn" (click)="chatService.cancelGeneration()">
            <mat-icon>stop</mat-icon> Parar geração
          </button>
        }
      </div>

      <div class="chat-panel__messages" #messagesContainer>
        @if (chatService.isLoading()) {
          <app-loading-spinner />
        } @else if (chatService.messages().length === 0) {
          <div class="chat-panel__welcome">
            <mat-icon class="welcome-icon">auto_awesome</mat-icon>
            <h3>Como posso ajudar com seu TCC?</h3>
            <p>Faça perguntas sobre estrutura, conteúdo, referências ou peça sugestões para seu trabalho.</p>
            <div class="suggestions">
              @for (suggestion of suggestions; track suggestion) {
                <button mat-stroked-button (click)="onSuggestion(suggestion)">
                  {{ suggestion }}
                </button>
              }
            </div>
          </div>
        } @else {
          @for (message of chatService.messages(); track message.id) {
            <app-chat-message [message]="message" />
          }
        }
      </div>

      <app-chat-input
        [disabled]="chatService.isGenerating()"
        (sendMessage)="onSendMessage($event)"
      />
    </div>
  `,
  styles: [`
    .chat-panel {
      display: flex;
      flex-direction: column;
      height: calc(100vh - 130px);
      margin: -24px;
      background: var(--mat-sys-surface);
    }

    .chat-panel__header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 16px 24px;
      border-bottom: 1px solid var(--mat-sys-outline-variant);
      background: var(--mat-sys-surface-container-low);
    }

    .chat-panel__title {
      display: flex;
      align-items: center;
      gap: 8px;

      h2 {
        margin: 0;
        font-size: 18px;
        font-weight: 500;
      }

      mat-icon {
        color: var(--mat-sys-primary);
      }
    }

    .chat-panel__messages {
      flex: 1;
      overflow-y: auto;
      padding: 24px;
    }

    .chat-panel__welcome {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 100%;
      text-align: center;
      color: var(--mat-sys-on-surface-variant);
      padding: 24px;

      .welcome-icon {
        font-size: 64px;
        width: 64px;
        height: 64px;
        color: var(--mat-sys-primary);
        margin-bottom: 16px;
      }

      h3 {
        margin: 0 0 8px;
        font-size: 22px;
        color: var(--mat-sys-on-surface);
      }

      p {
        margin: 0 0 24px;
        max-width: 480px;
      }
    }

    .suggestions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      justify-content: center;
      max-width: 600px;

      button {
        font-size: 13px;
      }
    }
  `],
})
export class ChatPanelComponent implements OnInit {
  readonly chatService = inject(ChatService);
  private readonly route = inject(ActivatedRoute);

  readonly messagesContainer = viewChild<ElementRef>('messagesContainer');

  readonly projectId = signal<string | null>(null);
  readonly conversationId = signal<string | null>(null);

  readonly suggestions = [
    'Sugira uma estrutura para meu TCC',
    'Como escrever a introdução?',
    'Ajude com o referencial teórico',
    'Dicas para a metodologia',
    'Como formatar nas normas ABNT?',
    'Gere um resumo do meu trabalho',
  ];

  ngOnInit(): void {
    const projectId = this.route.snapshot.paramMap.get('id');
    const conversationId = this.route.snapshot.paramMap.get('conversationId');

    if (projectId) this.projectId.set(projectId);
    if (conversationId) {
      this.conversationId.set(conversationId);
      this.chatService.loadMessages(conversationId).subscribe({
        next: () => this.scrollToBottom(),
        error: () => {},
      });
    } else {
      this.chatService.clearMessages();
    }
  }

  onSendMessage(message: string): void {
    this.chatService.sendMessage(message, this.conversationId() ?? undefined, this.projectId() ?? undefined);
    setTimeout(() => this.scrollToBottom(), 100);
  }

  onSuggestion(suggestion: string): void {
    this.onSendMessage(suggestion);
  }

  private scrollToBottom(): void {
    const container = this.messagesContainer()?.nativeElement;
    if (container) {
      setTimeout(() => {
        container.scrollTop = container.scrollHeight;
      }, 50);
    }
  }
}
