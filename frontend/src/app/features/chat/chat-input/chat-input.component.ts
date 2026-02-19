import { Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AutoResizeTextareaDirective } from '../../../shared/directives/auto-resize-textarea.directive';

@Component({
  selector: 'app-chat-input',
  standalone: true,
  imports: [
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    AutoResizeTextareaDirective,
  ],
  template: `
    <div class="chat-input">
      <mat-form-field appearance="outline" class="chat-input__field">
        <textarea
          matInput
          appAutoResize
          [(ngModel)]="messageText"
          placeholder="Digite sua mensagem..."
          (keydown.enter)="onSend($event)"
          rows="1"
          [disabled]="disabled()"
        ></textarea>
      </mat-form-field>
      <button
        mat-fab
        color="primary"
        (click)="onSend()"
        [disabled]="!messageText.trim() || disabled()"
        class="chat-input__send"
      >
        <mat-icon>send</mat-icon>
      </button>
    </div>
  `,
  styles: [`
    .chat-input {
      display: flex;
      align-items: flex-end;
      gap: 12px;
      padding: 16px;
      background: var(--mat-sys-surface);
      border-top: 1px solid var(--mat-sys-outline-variant);
    }

    .chat-input__field {
      flex: 1;

      textarea {
        max-height: 120px;
        resize: none;
      }
    }

    .chat-input__send {
      flex-shrink: 0;
      margin-bottom: 22px;
    }
  `],
})
export class ChatInputComponent {
  readonly disabled = input(false);
  readonly sendMessage = output<string>();

  messageText = '';

  onSend(event?: Event): void {
    if (event) {
      const keyEvent = event as KeyboardEvent;
      if (keyEvent.shiftKey) return; // Allow Shift+Enter for new line
      keyEvent.preventDefault();
    }

    const text = this.messageText.trim();
    if (!text) return;

    this.sendMessage.emit(text);
    this.messageText = '';
  }
}
