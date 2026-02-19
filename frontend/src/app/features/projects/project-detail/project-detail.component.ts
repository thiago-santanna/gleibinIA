import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatTabsModule } from '@angular/material/tabs';
import { MatDividerModule } from '@angular/material/divider';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { RelativeTimePipe } from '../../../shared/pipes/relative-time.pipe';
import { ProjectService } from '../services/project.service';

@Component({
  selector: 'app-project-detail',
  standalone: true,
  imports: [
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatTabsModule,
    MatDividerModule,
    PageHeaderComponent,
    LoadingSpinnerComponent,
    RelativeTimePipe,
  ],
  template: `
    @if (projectService.isLoading()) {
      <app-loading-spinner />
    } @else if (projectService.currentProject(); as project) {
      <app-page-header [title]="project.title" [subtitle]="project.theme">
        <button mat-stroked-button [routerLink]="['/projects', project.id, 'edit']">
          <mat-icon>edit</mat-icon> Editar
        </button>
        <button mat-stroked-button [routerLink]="['/projects', project.id, 'chat']">
          <mat-icon>chat</mat-icon> Chat com IA
        </button>
        <button mat-flat-button color="primary" [routerLink]="['/projects', project.id, 'editor']">
          <mat-icon>edit_document</mat-icon> Abrir Editor
        </button>
      </app-page-header>

      <mat-card>
        <mat-card-content>
          <mat-tab-group>
            <!-- Info Tab -->
            <mat-tab label="Informações">
              <div class="tab-content">
                <div class="info-grid">
                  <div class="info-item">
                    <label>Status</label>
                    <mat-chip [class]="'status-' + project.status">
                      {{ getStatusLabel(project.status) }}
                    </mat-chip>
                  </div>
                  <div class="info-item">
                    <label>Orientador</label>
                    <span>{{ project.advisor }}</span>
                  </div>
                  <div class="info-item">
                    <label>Instituição</label>
                    <span>{{ project.institution }}</span>
                  </div>
                  <div class="info-item">
                    <label>Criado em</label>
                    <span>{{ project.createdAt | relativeTime }}</span>
                  </div>
                  <div class="info-item">
                    <label>Última atualização</label>
                    <span>{{ project.updatedAt | relativeTime }}</span>
                  </div>
                </div>

                @if (project.description) {
                  <mat-divider />
                  <div class="description">
                    <h3>Descrição</h3>
                    <p>{{ project.description }}</p>
                  </div>
                }
              </div>
            </mat-tab>

            <!-- Sections Tab -->
            <mat-tab label="Estrutura do TCC">
              <div class="tab-content">
                @if (project.sections && project.sections.length > 0) {
                  <div class="sections-list">
                    @for (section of project.sections; track section.id) {
                      <div class="section-item">
                        <mat-icon>article</mat-icon>
                        <div>
                          <strong>{{ section.order }}. {{ section.title }}</strong>
                          <p class="section-preview">
                            {{ section.content ? (section.content.length + ' caracteres') : 'Sem conteúdo' }}
                          </p>
                        </div>
                      </div>
                    }
                  </div>
                } @else {
                  <p class="no-content">
                    A estrutura será criada quando você começar a editar o documento.
                  </p>
                }
              </div>
            </mat-tab>

            <!-- Export Tab -->
            <mat-tab label="Exportar">
              <div class="tab-content export-tab">
                <h3>Exportar Documento</h3>
                <p>Exporte seu TCC nos formatos disponíveis:</p>
                <div class="export-actions">
                  <button mat-stroked-button (click)="onExport('pdf')">
                    <mat-icon>picture_as_pdf</mat-icon> Exportar PDF
                  </button>
                  <button mat-stroked-button (click)="onExport('docx')">
                    <mat-icon>description</mat-icon> Exportar DOCX
                  </button>
                </div>
              </div>
            </mat-tab>
          </mat-tab-group>
        </mat-card-content>
      </mat-card>

      <div class="danger-zone">
        <mat-card>
          <mat-card-header>
            <mat-card-title class="danger-title">Zona de Perigo</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <p>Excluir permanentemente este projeto e todos os dados associados.</p>
            <button mat-flat-button color="warn" (click)="onDelete()">
              <mat-icon>delete</mat-icon> Excluir Projeto
            </button>
          </mat-card-content>
        </mat-card>
      </div>
    }
  `,
  styles: [`
    .tab-content {
      padding: 24px 0;
    }

    .info-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
    }

    .info-item {
      display: flex;
      flex-direction: column;
      gap: 4px;

      label {
        font-size: 12px;
        font-weight: 500;
        text-transform: uppercase;
        color: var(--mat-sys-on-surface-variant);
      }

      span { font-size: 15px; }
    }

    .description {
      padding-top: 16px;
      h3 { margin: 0 0 8px; font-size: 16px; }
      p { color: var(--mat-sys-on-surface-variant); }
    }

    .sections-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .section-item {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 12px;
      border-radius: 8px;
      background: var(--mat-sys-surface-container-low);

      strong { display: block; margin-bottom: 4px; }
      .section-preview { margin: 0; font-size: 13px; color: var(--mat-sys-on-surface-variant); }
    }

    .no-content {
      color: var(--mat-sys-on-surface-variant);
      text-align: center;
      padding: 32px;
    }

    .export-tab {
      text-align: center;
      h3 { margin: 0 0 8px; }
      p { color: var(--mat-sys-on-surface-variant); margin-bottom: 16px; }
    }

    .export-actions {
      display: flex;
      gap: 16px;
      justify-content: center;
    }

    .danger-zone {
      margin-top: 24px;
    }

    .danger-title {
      color: var(--mat-sys-error) !important;
    }

    .status-draft { background: #e5e7eb !important; color: #374151 !important; }
    .status-in_progress { background: #fef3c7 !important; color: #92400e !important; }
    .status-completed { background: #d1fae5 !important; color: #065f46 !important; }

    mat-divider { margin: 16px 0; }
  `],
})
export class ProjectDetailComponent implements OnInit {
  readonly projectService = inject(ProjectService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.projectService.getProject(id).subscribe({
      error: () => {
        // Mock
        this.projectService.currentProject.set({
          id,
          title: 'Inteligência Artificial na Educação',
          theme: 'Aplicações de IA no ensino superior brasileiro',
          advisor: 'Prof. Dr. Silva',
          institution: 'Universidade Federal',
          status: 'in_progress',
          description: 'Este trabalho explora as aplicações de inteligência artificial no contexto do ensino superior brasileiro, analisando ferramentas e metodologias.',
          sections: [
            { id: '1', title: 'Introdução', order: 1, content: '' },
            { id: '2', title: 'Referencial Teórico', order: 2, content: '' },
            { id: '3', title: 'Metodologia', order: 3, content: '' },
            { id: '4', title: 'Resultados e Discussão', order: 4, content: '' },
            { id: '5', title: 'Conclusão', order: 5, content: '' },
          ],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
      },
    });
  }

  getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      draft: 'Rascunho',
      in_progress: 'Em andamento',
      completed: 'Concluído',
    };
    return labels[status] || status;
  }

  onExport(format: 'pdf' | 'docx'): void {
    const project = this.projectService.currentProject();
    if (!project) return;

    this.snackBar.open(`Gerando ${format.toUpperCase()}...`, '', { duration: 2000 });
    this.projectService.exportProject(project.id, format).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${project.title}.${format}`;
        a.click();
        URL.revokeObjectURL(url);
      },
      error: () => {
        this.snackBar.open('Exportação será disponível com o backend', 'OK', { duration: 3000 });
      },
    });
  }

  onDelete(): void {
    const project = this.projectService.currentProject();
    if (!project) return;

    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Excluir Projeto',
        message: `Tem certeza que deseja excluir "${project.title}"? Esta ação não pode ser desfeita.`,
        confirmText: 'Excluir',
        confirmColor: 'warn',
      },
    });

    dialogRef.afterClosed().subscribe((confirmed) => {
      if (confirmed) {
        this.projectService.deleteProject(project.id).subscribe({
          next: () => {
            this.snackBar.open('Projeto excluído', 'OK', { duration: 3000 });
            this.router.navigate(['/projects']);
          },
          error: (err) => this.snackBar.open(err.message, 'Fechar', { duration: 5000 }),
        });
      }
    });
  }
}
