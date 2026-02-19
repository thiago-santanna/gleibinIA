import { Component, inject, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatChipsModule } from '@angular/material/chips';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { RelativeTimePipe } from '../../../shared/pipes/relative-time.pipe';
import { TruncatePipe } from '../../../shared/pipes/truncate.pipe';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { ProjectService } from '../services/project.service';
import { Project } from '../models/project.model';

@Component({
  selector: 'app-project-list',
  standalone: true,
  imports: [
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatPaginatorModule,
    MatChipsModule,
    MatMenuModule,
    PageHeaderComponent,
    EmptyStateComponent,
    LoadingSpinnerComponent,
    RelativeTimePipe,
    TruncatePipe,
    MatDividerModule,
  ],
  template: `
    <app-page-header title="Meus Projetos" subtitle="Gerencie seus trabalhos de conclusão de curso">
      <button mat-flat-button color="primary" routerLink="/projects/new">
        <mat-icon>add</mat-icon>
        Novo Projeto
      </button>
    </app-page-header>

    @if (projectService.isLoading()) {
      <app-loading-spinner />
    } @else if (projectService.projects().length === 0) {
      <app-empty-state>
        <mat-icon icon>folder_open</mat-icon>
        <h3 title>Nenhum projeto encontrado</h3>
        <p description>Comece criando seu primeiro projeto de TCC.</p>
        <button action mat-flat-button color="primary" routerLink="/projects/new">
          <mat-icon>add</mat-icon> Criar Projeto
        </button>
      </app-empty-state>
    } @else {
      <mat-card>
        <table mat-table [dataSource]="projectService.projects()" class="project-table">
          <ng-container matColumnDef="title">
            <th mat-header-cell *matHeaderCellDef>Título</th>
            <td mat-cell *matCellDef="let project">
              <a [routerLink]="['/projects', project.id]" class="project-link">
                {{ project.title }}
              </a>
            </td>
          </ng-container>

          <ng-container matColumnDef="theme">
            <th mat-header-cell *matHeaderCellDef>Tema</th>
            <td mat-cell *matCellDef="let project">{{ project.theme | truncate: 50 }}</td>
          </ng-container>

          <ng-container matColumnDef="advisor">
            <th mat-header-cell *matHeaderCellDef>Orientador</th>
            <td mat-cell *matCellDef="let project">{{ project.advisor }}</td>
          </ng-container>

          <ng-container matColumnDef="status">
            <th mat-header-cell *matHeaderCellDef>Status</th>
            <td mat-cell *matCellDef="let project">
              <mat-chip [class]="'status-' + project.status">
                {{ getStatusLabel(project.status) }}
              </mat-chip>
            </td>
          </ng-container>

          <ng-container matColumnDef="updatedAt">
            <th mat-header-cell *matHeaderCellDef>Atualizado</th>
            <td mat-cell *matCellDef="let project">{{ project.updatedAt | relativeTime }}</td>
          </ng-container>

          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef></th>
            <td mat-cell *matCellDef="let project">
              <button mat-icon-button [matMenuTriggerFor]="menu">
                <mat-icon>more_vert</mat-icon>
              </button>
              <mat-menu #menu="matMenu">
                <button mat-menu-item [routerLink]="['/projects', project.id]">
                  <mat-icon>visibility</mat-icon> Ver detalhes
                </button>
                <button mat-menu-item [routerLink]="['/projects', project.id, 'edit']">
                  <mat-icon>edit</mat-icon> Editar
                </button>
                <button mat-menu-item [routerLink]="['/projects', project.id, 'chat']">
                  <mat-icon>chat</mat-icon> Chat com IA
                </button>
                <button mat-menu-item [routerLink]="['/projects', project.id, 'editor']">
                  <mat-icon>edit_document</mat-icon> Editor
                </button>
                <mat-divider></mat-divider>
                <button mat-menu-item class="delete-action" (click)="onDelete(project)">
                  <mat-icon color="warn">delete</mat-icon>
                  <span>Excluir</span>
                </button>
              </mat-menu>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
          <tr mat-row *matRowDef="let row; columns: displayedColumns"></tr>
        </table>

        <mat-paginator
          [length]="projectService.totalProjects()"
          [pageSize]="10"
          [pageSizeOptions]="[5, 10, 25]"
          (page)="onPageChange($event)"
          showFirstLastButtons
        />
      </mat-card>
    }
  `,
  styles: [`
    .project-table {
      width: 100%;
    }

    .project-link {
      color: var(--mat-sys-primary);
      text-decoration: none;
      font-weight: 500;

      &:hover { text-decoration: underline; }
    }

    .status-draft { background: #e5e7eb !important; color: #374151 !important; }
    .status-in_progress { background: #fef3c7 !important; color: #92400e !important; }
    .status-completed { background: #d1fae5 !important; color: #065f46 !important; }

    .delete-action {
      color: var(--mat-sys-error) !important;
    }
  `],
})
export class ProjectListComponent implements OnInit {
  readonly projectService = inject(ProjectService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly router = inject(Router);

  readonly displayedColumns = ['title', 'theme', 'advisor', 'status', 'updatedAt', 'actions'];

  ngOnInit(): void {
    this.loadProjects();
  }

  getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      draft: 'Rascunho',
      in_progress: 'Em andamento',
      completed: 'Concluído',
    };
    return labels[status] || status;
  }

  onPageChange(event: PageEvent): void {
    this.loadProjects(event.pageIndex, event.pageSize);
  }

  onDelete(project: Project): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Excluir Projeto',
        message: `Tem certeza que deseja excluir o projeto "${project.title}"? Esta ação não pode ser desfeita.`,
        confirmText: 'Excluir',
        confirmColor: 'warn',
      },
    });

    dialogRef.afterClosed().subscribe((confirmed) => {
      if (confirmed) {
        this.projectService.deleteProject(project.id).subscribe({
          next: () => {
            this.snackBar.open('Projeto excluído com sucesso', 'OK', { duration: 3000 });
            this.loadProjects();
          },
          error: (err) => {
            this.snackBar.open(err.message || 'Erro ao excluir projeto', 'Fechar', { duration: 5000 });
          },
        });
      }
    });
  }

  private loadProjects(page = 0, size = 10): void {
    this.projectService.loadProjects(page, size).subscribe({
      error: () => {
        // Mock data fallback
        this.projectService.projects.set([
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
            theme: 'Vulnerabilidades em dispositivos IoT',
            advisor: 'Prof. Dra. Santos',
            institution: 'Universidade Federal',
            status: 'draft',
            createdAt: new Date(Date.now() - 86400000).toISOString(),
            updatedAt: new Date(Date.now() - 86400000).toISOString(),
          },
        ]);
        this.projectService.totalProjects.set(2);
      },
    });
  }
}
