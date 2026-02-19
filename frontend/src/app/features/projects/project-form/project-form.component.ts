import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { ProjectService } from '../services/project.service';

@Component({
  selector: 'app-project-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    PageHeaderComponent,
  ],
  template: `
    <app-page-header
      [title]="isEditMode() ? 'Editar Projeto' : 'Novo Projeto'"
      [subtitle]="isEditMode() ? 'Atualize as informações do projeto' : 'Crie um novo trabalho de conclusão'"
    />

    <mat-card>
      <mat-card-content>
        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="project-form">
          <mat-form-field appearance="outline">
            <mat-label>Título do TCC</mat-label>
            <input matInput formControlName="title" placeholder="Ex: Inteligência Artificial na Educação" />
            <mat-icon matPrefix>title</mat-icon>
            @if (form.controls.title.hasError('required') && form.controls.title.touched) {
              <mat-error>Título é obrigatório</mat-error>
            }
            @if (form.controls.title.hasError('minlength') && form.controls.title.touched) {
              <mat-error>Mínimo de 5 caracteres</mat-error>
            }
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Tema</mat-label>
            <textarea
              matInput
              formControlName="theme"
              placeholder="Descreva o tema do seu trabalho"
              rows="3"
            ></textarea>
            <mat-icon matPrefix>subject</mat-icon>
            @if (form.controls.theme.hasError('required') && form.controls.theme.touched) {
              <mat-error>Tema é obrigatório</mat-error>
            }
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Orientador</mat-label>
            <input matInput formControlName="advisor" placeholder="Nome do orientador" />
            <mat-icon matPrefix>person</mat-icon>
            @if (form.controls.advisor.hasError('required') && form.controls.advisor.touched) {
              <mat-error>Orientador é obrigatório</mat-error>
            }
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Instituição</mat-label>
            <input matInput formControlName="institution" placeholder="Universidade / Faculdade" />
            <mat-icon matPrefix>school</mat-icon>
            @if (form.controls.institution.hasError('required') && form.controls.institution.touched) {
              <mat-error>Instituição é obrigatória</mat-error>
            }
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Descrição (opcional)</mat-label>
            <textarea
              matInput
              formControlName="description"
              placeholder="Uma breve descrição sobre o trabalho"
              rows="4"
            ></textarea>
            <mat-icon matPrefix>description</mat-icon>
          </mat-form-field>

          @if (isEditMode()) {
            <mat-form-field appearance="outline">
              <mat-label>Status</mat-label>
              <mat-select formControlName="status">
                <mat-option value="draft">Rascunho</mat-option>
                <mat-option value="in_progress">Em andamento</mat-option>
                <mat-option value="completed">Concluído</mat-option>
              </mat-select>
              <mat-icon matPrefix>flag</mat-icon>
            </mat-form-field>
          }

          <div class="form-actions">
            <button mat-button type="button" (click)="onCancel()">Cancelar</button>
            <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid || isSaving()">
              @if (isSaving()) {
                Salvando...
              } @else {
                {{ isEditMode() ? 'Salvar' : 'Criar Projeto' }}
              }
            </button>
          </div>
        </form>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .project-form {
      display: flex;
      flex-direction: column;
      max-width: 640px;
    }

    .form-actions {
      display: flex;
      gap: 12px;
      justify-content: flex-end;
      margin-top: 8px;
    }
  `],
})
export class ProjectFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly projectService = inject(ProjectService);
  private readonly snackBar = inject(MatSnackBar);

  readonly isEditMode = signal(false);
  readonly isSaving = signal(false);

  readonly form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(5)]],
    theme: ['', [Validators.required]],
    advisor: ['', [Validators.required]],
    institution: ['', [Validators.required]],
    description: [''],
    status: ['draft'],
  });

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode.set(true);
      this.projectService.getProject(id).subscribe({
        next: (project) => {
          this.form.patchValue({
            title: project.title,
            theme: project.theme,
            advisor: project.advisor,
            institution: project.institution,
            description: project.description || '',
            status: project.status,
          });
        },
      });
    }
  }

  onSubmit(): void {
    if (this.form.invalid) return;
    this.isSaving.set(true);

    const data = this.form.getRawValue();
    const id = this.route.snapshot.paramMap.get('id');

    const request$ = id
      ? this.projectService.updateProject(id, data as any)
      : this.projectService.createProject(data);

    request$.subscribe({
      next: (project) => {
        this.isSaving.set(false);
        this.snackBar.open(
          id ? 'Projeto atualizado!' : 'Projeto criado!',
          'OK',
          { duration: 3000 }
        );
        this.router.navigate(['/projects', project.id]);
      },
      error: (err) => {
        this.isSaving.set(false);
        this.snackBar.open(err.message || 'Erro ao salvar', 'Fechar', { duration: 5000 });
      },
    });
  }

  onCancel(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.router.navigate(['/projects', id]);
    } else {
      this.router.navigate(['/projects']);
    }
  }
}
