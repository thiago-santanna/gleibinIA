import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { MatSnackBar } from '@angular/material/snack-bar';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { RelativeTimePipe } from '../../../shared/pipes/relative-time.pipe';
import { TruncatePipe } from '../../../shared/pipes/truncate.pipe';
import { ChatService } from '../services/chat.service';

@Component({
  selector: 'app-chat-history',
  standalone: true,
  imports: [
    RouterLink,
    MatListModule,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
    MatDividerModule,
    PageHeaderComponent,
    EmptyStateComponent,
    LoadingSpinnerComponent,
    RelativeTimePipe,
    TruncatePipe,
  ],
  template: `
    <app-page-header title="Histórico de Conversas" subtitle="Suas conversas anteriores com a IA">
      <button mat-flat-button color="primary" routerLink="/chat">
        <mat-icon>add</mat-icon> Nova Conversa
      </button>
    </app-page-header>

    @if (chatService.isLoading()) {
      <app-loading-spinner />
    } @else if (chatService.conversations().length === 0) {
      <app-empty-state>
        <mat-icon icon>forum</mat-icon>
        <h3 title>Nenhuma conversa ainda</h3>
        <p description>Inicie uma conversa com a IA para criar seu TCC.</p>
        <button action mat-flat-button color="primary" routerLink="/chat">
          <mat-icon>chat</mat-icon> Iniciar Conversa
        </button>
      </app-empty-state>
    } @else {
      <mat-nav-list>
        @for (conv of chatService.conversations(); track conv.id) {
          <mat-list-item [routerLink]="['/chat', conv.id]">
            <mat-icon matListItemIcon>chat_bubble</mat-icon>
            <span matListItemTitle>{{ conv.title }}</span>
            <span matListItemLine>
              {{ conv.messageCount }} mensagens · {{ conv.updatedAt | relativeTime }}
            </span>
            <button matListItemMeta mat-icon-button [matMenuTriggerFor]="menu" (click)="$event.stopPropagation()">
              <mat-icon>more_vert</mat-icon>
            </button>
            <mat-menu #menu="matMenu">
              <button mat-menu-item (click)="onDelete(conv.id)">
                <mat-icon color="warn">delete</mat-icon>
                <span>Excluir</span>
              </button>
            </mat-menu>
          </mat-list-item>
        }
      </mat-nav-list>
    }
  `,
})
export class ChatHistoryComponent implements OnInit {
  readonly chatService = inject(ChatService);
  private readonly snackBar = inject(MatSnackBar);

  ngOnInit(): void {
    this.chatService.loadConversations().subscribe({
      error: () => {
        // Mock data
        this.chatService.conversations.set([
          {
            id: '1',
            title: 'Estrutura do TCC - IA na Educação',
            lastMessage: 'A estrutura recomendada está dividida em 5 capítulos...',
            messageCount: 12,
            createdAt: new Date(Date.now() - 3600000).toISOString(),
            updatedAt: new Date(Date.now() - 3600000).toISOString(),
          },
          {
            id: '2',
            title: 'Referencial Teórico',
            lastMessage: 'Para o referencial teórico, sugiro começar por...',
            messageCount: 8,
            createdAt: new Date(Date.now() - 86400000).toISOString(),
            updatedAt: new Date(Date.now() - 86400000).toISOString(),
          },
        ]);
      },
    });
  }

  onDelete(id: string): void {
    this.chatService.deleteConversation(id).subscribe({
      next: () => this.snackBar.open('Conversa excluída', 'OK', { duration: 3000 }),
      error: () => {
        // Mock: remove from local
        this.chatService.conversations.update((convs) => convs.filter((c) => c.id !== id));
        this.snackBar.open('Conversa excluída', 'OK', { duration: 3000 });
      },
    });
  }
}
