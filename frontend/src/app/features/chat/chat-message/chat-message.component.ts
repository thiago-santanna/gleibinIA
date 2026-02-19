import { Component, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { DatePipe } from '@angular/common';
import { ChatMessage } from '../models/chat.model';

@Component({
  selector: 'app-chat-message',
  standalone: true,
  imports: [MatIconModule, DatePipe],
  template: `
    <div class="message" [class.message--user]="message().role === 'user'" [class.message--assistant]="message().role === 'assistant'">
      <div class="message__avatar">
        @if (message().role === 'user') {
          <mat-icon>person</mat-icon>
        } @else {
          <mat-icon>smart_toy</mat-icon>
        }
      </div>
      <div class="message__content">
        <div class="message__header">
          <span class="message__role">{{ message().role === 'user' ? 'Você' : 'IA Assistente' }}</span>
          <span class="message__time">{{ message().timestamp | date:'HH:mm' }}</span>
        </div>
        <div class="message__text" [class.message__text--streaming]="message().isStreaming">
          {{ message().content }}
          @if (message().isStreaming) {
            <span class="cursor">▊</span>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .message {
      display: flex;
      gap: 12px;
      padding: 16px;
      border-radius: 12px;
      margin-bottom: 8px;
    }

    .message--user {
      background: var(--mat-sys-primary-container);
    }

    .message--assistant {
      background: var(--mat-sys-surface-container);
    }

    .message__avatar {
      flex-shrink: 0;
      width: 36px;
      height: 36px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--mat-sys-surface-variant);

      mat-icon {
        font-size: 20px;
        width: 20px;
        height: 20px;
      }
    }

    .message--user .message__avatar {
      background: var(--mat-sys-primary);
      color: var(--mat-sys-on-primary);
    }

    .message--assistant .message__avatar {
      background: var(--mat-sys-tertiary);
      color: var(--mat-sys-on-tertiary);
    }

    .message__content {
      flex: 1;
      min-width: 0;
    }

    .message__header {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 4px;
    }

    .message__role {
      font-size: 13px;
      font-weight: 600;
    }

    .message__time {
      font-size: 11px;
      color: var(--mat-sys-on-surface-variant);
    }

    .message__text {
      font-size: 14px;
      line-height: 1.6;
      white-space: pre-wrap;
      word-break: break-word;
    }

    .cursor {
      animation: blink 1s step-end infinite;
    }

    @keyframes blink {
      50% { opacity: 0; }
    }
  `],
})
export class ChatMessageComponent {
  readonly message = input.required<ChatMessage>();
}
