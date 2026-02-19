import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ApiService } from '../../../core/services/api.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule,
  ],
  template: `
    <form [formGroup]="form" (ngSubmit)="onSubmit()" class="auth-form">
      <h2 class="auth-form__heading">Recuperar senha</h2>
      <p class="auth-form__description">
        Informe seu e-mail e enviaremos instruções para redefinir sua senha.
      </p>

      <mat-form-field appearance="outline" class="auth-form__field">
        <mat-label>E-mail</mat-label>
        <input matInput formControlName="email" type="email" placeholder="seu@email.com" />
        <mat-icon matPrefix>email</mat-icon>
        @if (form.controls.email.hasError('required') && form.controls.email.touched) {
          <mat-error>E-mail é obrigatório</mat-error>
        }
        @if (form.controls.email.hasError('email') && form.controls.email.touched) {
          <mat-error>E-mail inválido</mat-error>
        }
      </mat-form-field>

      <button
        mat-flat-button
        color="primary"
        type="submit"
        class="auth-form__submit"
        [disabled]="form.invalid || submitted"
      >
        @if (submitted) {
          E-mail enviado!
        } @else {
          Enviar instruções
        }
      </button>

      <p class="auth-form__footer">
        Lembrou da senha?
        <a routerLink="/auth/login" class="auth-form__link">Voltar ao login</a>
      </p>
    </form>
  `,
  styles: [`
    .auth-form {
      display: flex;
      flex-direction: column;
    }

    .auth-form__heading {
      text-align: center;
      margin: 0 0 8px;
      font-size: 20px;
      font-weight: 500;
    }

    .auth-form__description {
      text-align: center;
      font-size: 14px;
      color: var(--mat-sys-on-surface-variant);
      margin: 0 0 24px;
    }

    .auth-form__field { width: 100%; }

    .auth-form__link {
      color: var(--mat-sys-primary);
      text-decoration: none;
      font-size: 14px;
      font-weight: 500;
      &:hover { text-decoration: underline; }
    }

    .auth-form__submit {
      height: 48px;
      font-size: 16px;
      margin-bottom: 16px;
    }

    .auth-form__footer {
      text-align: center;
      font-size: 14px;
      color: var(--mat-sys-on-surface-variant);
    }
  `],
})
export class ForgotPasswordComponent {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ApiService);
  private readonly snackBar = inject(MatSnackBar);

  submitted = false;

  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
  });

  onSubmit(): void {
    if (this.form.invalid) return;

    const { email } = this.form.getRawValue();
    this.api.post('/auth/forgot-password', { email }).subscribe({
      next: () => {
        this.submitted = true;
        this.snackBar.open('Instruções enviadas para seu e-mail', 'OK', { duration: 5000 });
      },
      error: (err) => {
        this.snackBar.open(err.message || 'Erro ao enviar e-mail', 'Fechar', { duration: 5000 });
      },
    });
  }
}
