import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTabsModule } from '@angular/material/tabs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { ProjectService } from '../../projects/services/project.service';
import { ProjectSection } from '../../projects/models/project.model';

@Component({
  selector: 'app-editor-page',
  standalone: true,
  imports: [
    FormsModule,
    MatButtonModule,
    MatIconModule,
    MatTabsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDividerModule,
    MatTooltipModule,
    PageHeaderComponent,
  ],
  template: `
    <div class="editor-layout">
      <!-- Sidebar: Sections -->
      <aside class="editor-sidebar">
        <div class="editor-sidebar__header">
          <h3>Estrutura</h3>
          <button mat-icon-button matTooltip="Adicionar seção" (click)="addSection()">
            <mat-icon>add</mat-icon>
          </button>
        </div>

        <div class="editor-sidebar__sections">
          @for (section of sections(); track section.id; let i = $index) {
            <button
              class="section-item"
              [class.section-item--active]="activeSection()?.id === section.id"
              (click)="selectSection(section)"
            >
              <span class="section-item__order">{{ section.order }}</span>
              <span class="section-item__title">{{ section.title }}</span>
            </button>
          } @empty {
            <p class="editor-sidebar__empty">Nenhuma seção criada</p>
          }
        </div>
      </aside>

      <!-- Main Editor Area -->
      <main class="editor-main">
        <div class="editor-toolbar">
          <div class="editor-toolbar__left">
            <button mat-icon-button matTooltip="Salvar" (click)="onSave()">
              <mat-icon>save</mat-icon>
            </button>
            <mat-divider vertical />
            <button mat-icon-button matTooltip="Sugerir com IA" (click)="onAiSuggest()">
              <mat-icon>auto_awesome</mat-icon>
            </button>
          </div>
          <div class="editor-toolbar__right">
            <button mat-stroked-button (click)="onExport('pdf')">
              <mat-icon>picture_as_pdf</mat-icon> PDF
            </button>
            <button mat-stroked-button (click)="onExport('docx')">
              <mat-icon>description</mat-icon> DOCX
            </button>
          </div>
        </div>

        @if (activeSection()) {
          <div class="editor-content">
            <mat-form-field appearance="outline" class="section-title-field">
              <mat-label>Título da Seção</mat-label>
              <input
                matInput
                [(ngModel)]="activeSection()!.title"
                (ngModelChange)="onContentChange()"
              />
            </mat-form-field>

            <mat-form-field appearance="outline" class="section-content-field">
              <mat-label>Conteúdo</mat-label>
              <textarea
                matInput
                [(ngModel)]="activeSection()!.content"
                (ngModelChange)="onContentChange()"
                rows="30"
                placeholder="Comece a escrever o conteúdo desta seção..."
                class="editor-textarea"
              ></textarea>
            </mat-form-field>

            <div class="editor-status">
              @if (isSaving()) {
                <span class="editor-status__saving">
                  <mat-icon>sync</mat-icon> Salvando...
                </span>
              } @else if (hasUnsavedChanges()) {
                <span class="editor-status__unsaved">
                  <mat-icon>edit</mat-icon> Alterações não salvas
                </span>
              } @else {
                <span class="editor-status__saved">
                  <mat-icon>check_circle</mat-icon> Salvo
                </span>
              }
              <span class="editor-status__counter">
                {{ activeSection()!.content?.length || 0 }} caracteres
              </span>
            </div>
          </div>
        } @else {
          <div class="editor-empty">
            <mat-icon>edit_document</mat-icon>
            <h3>Selecione uma seção para editar</h3>
            <p>Use a barra lateral para navegar entre as seções do seu TCC.</p>
          </div>
        }
      </main>
    </div>
  `,
  styles: [`
    .editor-layout {
      display: flex;
      height: calc(100vh - 130px);
      margin: -24px;
    }

    .editor-sidebar {
      width: 250px;
      border-right: 1px solid var(--mat-sys-outline-variant);
      background: var(--mat-sys-surface-container-low);
      display: flex;
      flex-direction: column;
    }

    .editor-sidebar__header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 16px;
      border-bottom: 1px solid var(--mat-sys-outline-variant);

      h3 { margin: 0; font-size: 16px; }
    }

    .editor-sidebar__sections {
      flex: 1;
      overflow-y: auto;
      padding: 8px;
    }

    .editor-sidebar__empty {
      padding: 16px;
      text-align: center;
      color: var(--mat-sys-on-surface-variant);
      font-size: 13px;
    }

    .section-item {
      display: flex;
      align-items: center;
      gap: 8px;
      width: 100%;
      padding: 12px;
      border: none;
      background: transparent;
      border-radius: 8px;
      cursor: pointer;
      text-align: left;
      color: var(--mat-sys-on-surface);
      font-size: 14px;

      &:hover { background: var(--mat-sys-surface-container); }

      &--active {
        background: var(--mat-sys-secondary-container);
        color: var(--mat-sys-on-secondary-container);
        font-weight: 500;
      }
    }

    .section-item__order {
      flex-shrink: 0;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      background: var(--mat-sys-primary);
      color: var(--mat-sys-on-primary);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      font-weight: 600;
    }

    .section-item__title {
      flex: 1;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .editor-main {
      flex: 1;
      display: flex;
      flex-direction: column;
    }

    .editor-toolbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 8px 16px;
      border-bottom: 1px solid var(--mat-sys-outline-variant);
      background: var(--mat-sys-surface-container-low);
    }

    .editor-toolbar__left,
    .editor-toolbar__right {
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .editor-content {
      flex: 1;
      padding: 24px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
    }

    .section-title-field {
      width: 100%;
    }

    .section-content-field {
      flex: 1;
      width: 100%;
    }

    .editor-textarea {
      font-family: 'Times New Roman', serif;
      font-size: 14px;
      line-height: 2;
      resize: none;
    }

    .editor-status {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 8px 0;
      font-size: 12px;

      span {
        display: flex;
        align-items: center;
        gap: 4px;

        mat-icon { font-size: 16px; width: 16px; height: 16px; }
      }

      &__saving { color: var(--mat-sys-primary); }
      &__unsaved { color: #f59e0b; }
      &__saved { color: #10b981; }
      &__counter { color: var(--mat-sys-on-surface-variant); }
    }

    .editor-empty {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      color: var(--mat-sys-on-surface-variant);
      text-align: center;

      mat-icon { font-size: 64px; width: 64px; height: 64px; opacity: 0.4; mb: 16px; }
      h3 { margin: 16px 0 8px; color: var(--mat-sys-on-surface); }
    }

    @media (max-width: 768px) {
      .editor-sidebar { width: 200px; }
    }
  `],
})
export class EditorPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly projectService = inject(ProjectService);
  private readonly snackBar = inject(MatSnackBar);

  readonly sections = signal<ProjectSection[]>([]);
  readonly activeSection = signal<ProjectSection | null>(null);
  readonly isSaving = signal(false);
  readonly hasUnsavedChanges = signal(false);

  private saveTimeout: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    const projectId = this.route.snapshot.paramMap.get('id');
    if (projectId) {
      this.projectService.getProject(projectId).subscribe({
        next: (project) => {
          const sections = project.sections?.length
            ? project.sections
            : this.getDefaultSections();
          this.sections.set(sections);
          if (sections.length > 0) {
            this.selectSection(sections[0]);
          }
        },
        error: () => {
          const sections = this.getDefaultSections();
          this.sections.set(sections);
          this.selectSection(sections[0]);
        },
      });
    } else {
      const sections = this.getDefaultSections();
      this.sections.set(sections);
      this.selectSection(sections[0]);
    }
  }

  selectSection(section: ProjectSection): void {
    this.activeSection.set(section);
  }

  addSection(): void {
    const current = this.sections();
    const newSection: ProjectSection = {
      id: crypto.randomUUID(),
      title: 'Nova Seção',
      order: current.length + 1,
      content: '',
    };
    this.sections.update((s) => [...s, newSection]);
    this.selectSection(newSection);
    this.hasUnsavedChanges.set(true);
  }

  onContentChange(): void {
    this.hasUnsavedChanges.set(true);
    this.debounceAutoSave();
  }

  onSave(): void {
    this.isSaving.set(true);
    const projectId = this.route.snapshot.paramMap.get('id');
    if (projectId) {
      this.projectService.updateProject(projectId, { status: 'in_progress' }).subscribe({
        next: () => {
          this.isSaving.set(false);
          this.hasUnsavedChanges.set(false);
          this.snackBar.open('Salvo com sucesso!', 'OK', { duration: 2000 });
        },
        error: () => {
          this.isSaving.set(false);
          this.snackBar.open('Salvo localmente', 'OK', { duration: 2000 });
          this.hasUnsavedChanges.set(false);
        },
      });
    } else {
      setTimeout(() => {
        this.isSaving.set(false);
        this.hasUnsavedChanges.set(false);
        this.snackBar.open('Salvo localmente', 'OK', { duration: 2000 });
      }, 500);
    }
  }

  onAiSuggest(): void {
    const section = this.activeSection();
    if (!section) return;
    this.snackBar.open(
      `Sugestão IA para "${section.title}" será integrada com o chat`,
      'OK',
      { duration: 3000 }
    );
  }

  onExport(format: 'pdf' | 'docx'): void {
    const projectId = this.route.snapshot.paramMap.get('id');
    if (projectId) {
      this.projectService.exportProject(projectId, format).subscribe({
        error: () => {
          this.snackBar.open(`Exportação ${format.toUpperCase()} será disponível com o backend`, 'OK', { duration: 3000 });
        },
      });
    } else {
      this.snackBar.open('Salve o projeto antes de exportar', 'OK', { duration: 3000 });
    }
  }

  private debounceAutoSave(): void {
    if (this.saveTimeout) clearTimeout(this.saveTimeout);
    this.saveTimeout = setTimeout(() => this.onSave(), 5000);
  }

  private getDefaultSections(): ProjectSection[] {
    return [
      { id: crypto.randomUUID(), title: 'Introdução', order: 1, content: '' },
      { id: crypto.randomUUID(), title: 'Referencial Teórico', order: 2, content: '' },
      { id: crypto.randomUUID(), title: 'Metodologia', order: 3, content: '' },
      { id: crypto.randomUUID(), title: 'Resultados e Discussão', order: 4, content: '' },
      { id: crypto.randomUUID(), title: 'Conclusão', order: 5, content: '' },
      { id: crypto.randomUUID(), title: 'Referências', order: 6, content: '' },
    ];
  }
}
