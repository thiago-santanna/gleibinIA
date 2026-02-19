import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatChipsModule } from '@angular/material/chips';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { RelativeTimePipe } from '../../shared/pipes/relative-time.pipe';
import { TruncatePipe } from '../../shared/pipes/truncate.pipe';
import { AuthService } from '../../core/auth/auth.service';
import { ApiService } from '../../core/services/api.service';
import { Project } from '../projects/models/project.model';

interface DashboardStats {
  totalProjects: number;
  inProgressProjects: number;
  completedProjects: number;
  totalConversations: number;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatListModule,
    MatChipsModule,
    PageHeaderComponent,
    RelativeTimePipe,
    TruncatePipe,
  ],
  template: `
    <app-page-header
      title="Dashboard"
      [subtitle]="'Bem-vindo(a), ' + (authService.currentUser()?.name || 'Usuário')"
    >
      <button mat-flat-button color="primary" routerLink="/projects/new">
        <mat-icon>add</mat-icon>
        Novo Projeto
      </button>
    </app-page-header>

    <div class="dashboard-grid">
      <!-- Stats Cards -->
      <div class="stats-row">
        <mat-card class="stat-card">
          <mat-card-content>
            <mat-icon class="stat-card__icon stat-card__icon--primary">folder</mat-icon>
            <div class="stat-card__info">
              <span class="stat-card__value">{{ stats().totalProjects }}</span>
              <span class="stat-card__label">Total de Projetos</span>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="stat-card">
          <mat-card-content>
            <mat-icon class="stat-card__icon stat-card__icon--warning">pending</mat-icon>
            <div class="stat-card__info">
              <span class="stat-card__value">{{ stats().inProgressProjects }}</span>
              <span class="stat-card__label">Em Andamento</span>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="stat-card">
          <mat-card-content>
            <mat-icon class="stat-card__icon stat-card__icon--success">check_circle</mat-icon>
            <div class="stat-card__info">
              <span class="stat-card__value">{{ stats().completedProjects }}</span>
              <span class="stat-card__label">Concluídos</span>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="stat-card">
          <mat-card-content>
            <mat-icon class="stat-card__icon stat-card__icon--info">chat</mat-icon>
            <div class="stat-card__info">
              <span class="stat-card__value">{{ stats().totalConversations }}</span>
              <span class="stat-card__label">Conversas</span>
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <!-- Recent Projects -->
      <div class="dashboard-section">
        <mat-card>
          <mat-card-header>
            <mat-card-title>Projetos Recentes</mat-card-title>
            <span class="spacer"></span>
            <a mat-button routerLink="/projects" color="primary">Ver todos</a>
          </mat-card-header>
          <mat-card-content>
            @if (recentProjects().length === 0) {
              <div class="empty-message">
                <mat-icon>folder_open</mat-icon>
                <p>Nenhum projeto ainda. Crie seu primeiro TCC!</p>
                <button mat-stroked-button color="primary" routerLink="/projects/new">
                  <mat-icon>add</mat-icon> Criar Projeto
                </button>
              </div>
            } @else {
              <mat-list>
                @for (project of recentProjects(); track project.id) {
                  <mat-list-item [routerLink]="['/projects', project.id]" class="clickable-item">
                    <mat-icon matListItemIcon>description</mat-icon>
                    <span matListItemTitle>{{ project.title }}</span>
                    <span matListItemLine>
                      {{ project.theme | truncate: 60 }} · {{ project.updatedAt | relativeTime }}
                    </span>
                    <mat-chip matListItemMeta [class]="'status-' + project.status">
                      {{ getStatusLabel(project.status) }}
                    </mat-chip>
                  </mat-list-item>
                }
              </mat-list>
            }
          </mat-card-content>
        </mat-card>
      </div>

      <!-- Quick Actions -->
      <div class="dashboard-section">
        <mat-card>
          <mat-card-header>
            <mat-card-title>Ações Rápidas</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="quick-actions">
              <button mat-stroked-button routerLink="/projects/new" class="quick-action">
                <mat-icon>note_add</mat-icon>
                <span>Novo Projeto</span>
              </button>
              <button mat-stroked-button routerLink="/chat" class="quick-action">
                <mat-icon>smart_toy</mat-icon>
                <span>Chat com IA</span>
              </button>
              <button mat-stroked-button routerLink="/subscription/plans" class="quick-action">
                <mat-icon>upgrade</mat-icon>
                <span>Ver Planos</span>
              </button>
            </div>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-grid {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .stats-row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
    }

    .stat-card mat-card-content {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 24px !important;
    }

    .stat-card__icon {
      font-size: 40px;
      width: 40px;
      height: 40px;

      &--primary { color: var(--mat-sys-primary); }
      &--warning { color: #f59e0b; }
      &--success { color: #10b981; }
      &--info { color: #3b82f6; }
    }

    .stat-card__info {
      display: flex;
      flex-direction: column;
    }

    .stat-card__value {
      font-size: 28px;
      font-weight: 600;
      color: var(--mat-sys-on-surface);
    }

    .stat-card__label {
      font-size: 13px;
      color: var(--mat-sys-on-surface-variant);
    }

    mat-card-header {
      display: flex;
      align-items: center;
    }

    .spacer { flex: 1; }

    .clickable-item { cursor: pointer; }

    .status-draft { background: #e5e7eb !important; color: #374151 !important; }
    .status-in_progress { background: #fef3c7 !important; color: #92400e !important; }
    .status-completed { background: #d1fae5 !important; color: #065f46 !important; }

    .empty-message {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 32px;
      color: var(--mat-sys-on-surface-variant);
      text-align: center;

      mat-icon {
        font-size: 48px;
        width: 48px;
        height: 48px;
        opacity: 0.5;
        margin-bottom: 8px;
      }
    }

    .quick-actions {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 12px;
    }

    .quick-action {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      padding: 24px 16px !important;
      height: auto !important;

      mat-icon { font-size: 32px; width: 32px; height: 32px; }
    }
  `],
})
export class DashboardComponent implements OnInit {
  readonly authService = inject(AuthService);
  private readonly api = inject(ApiService);

  readonly stats = signal<DashboardStats>({
    totalProjects: 0,
    inProgressProjects: 0,
    completedProjects: 0,
    totalConversations: 0,
  });

  readonly recentProjects = signal<Project[]>([]);

  ngOnInit(): void {
    this.loadStats();
    this.loadRecentProjects();
  }

  getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      draft: 'Rascunho',
      in_progress: 'Em andamento',
      completed: 'Concluído',
    };
    return labels[status] || status;
  }

  private loadStats(): void {
    this.api.get<DashboardStats>('/dashboard/stats').subscribe({
      next: (stats) => this.stats.set(stats),
      error: () => {
        // Use mock data on error
        this.stats.set({
          totalProjects: 3,
          inProgressProjects: 2,
          completedProjects: 1,
          totalConversations: 12,
        });
      },
    });
  }

  private loadRecentProjects(): void {
    this.api.get<Project[]>('/projects', { page: 0, size: 5, sort: 'updatedAt,desc' }).subscribe({
      next: (projects) => this.recentProjects.set(projects),
      error: () => {
        // Use mock data on error
        this.recentProjects.set([
          {
            id: '1',
            title: 'Inteligência Artificial na Educação',
            theme: 'Aplicações de IA no ensino superior brasileiro',
            advisor: 'Prof. Dr. Silva',
            institution: 'Universidade Federal',
            status: 'in_progress',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          {
            id: '2',
            title: 'Segurança em IoT',
            theme: 'Vulnerabilidades em dispositivos IoT domésticos',
            advisor: 'Prof. Dra. Santos',
            institution: 'Universidade Federal',
            status: 'draft',
            createdAt: new Date(Date.now() - 86400000).toISOString(),
            updatedAt: new Date(Date.now() - 86400000).toISOString(),
          },
        ]);
      },
    });
  }
}
