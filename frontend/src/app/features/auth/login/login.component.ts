import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-login',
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
      <h2 class="auth-form__heading">Entrar na sua conta</h2>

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

      <mat-form-field appearance="outline" class="auth-form__field">
        <mat-label>Senha</mat-label>
        <input
          matInput
          formControlName="password"
          [type]="hidePassword() ? 'password' : 'text'"
          placeholder="Sua senha"
        />
        <mat-icon matPrefix>lock</mat-icon>
        <button
          mat-icon-button
          matSuffix
          type="button"
          (click)="hidePassword.set(!hidePassword())"
        >
          <mat-icon>{{ hidePassword() ? 'visibility_off' : 'visibility' }}</mat-icon>
        </button>
        @if (form.controls.password.hasError('required') && form.controls.password.touched) {
          <mat-error>Senha é obrigatória</mat-error>
        }
      </mat-form-field>

      <div class="auth-form__forgot">
        <a routerLink="/auth/forgot-password" class="auth-form__link">Esqueceu a senha?</a>
      </div>

      <button
        mat-flat-button
        color="primary"
        type="submit"
        class="auth-form__submit"
        [disabled]="form.invalid || authService.isLoading()"
      >
        @if (authService.isLoading()) {
          Entrando...
        } @else {
          Entrar
        }
      </button>

      <p class="auth-form__footer">
        Não tem uma conta?
        <a routerLink="/auth/register" class="auth-form__link">Cadastre-se</a>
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
      margin: 0 0 24px;
      font-size: 20px;
      font-weight: 500;
      color: var(--mat-sys-on-surface);
    }

    .auth-form__field {
      width: 100%;
    }

    .auth-form__forgot {
      text-align: right;
      margin: -8px 0 16px;
    }

    .auth-form__link {
      color: var(--mat-sys-primary);
      text-decoration: none;
      font-size: 14px;
      font-weight: 500;

      &:hover {
        text-decoration: underline;
      }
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
export class LoginComponent {
  readonly authService = inject(AuthService);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  readonly hidePassword = signal(true);

  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  onSubmit(): void {
    if (this.form.invalid) return;

    const { email, password } = this.form.getRawValue();
    this.authService.login({ email, password }).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: (err) => {
        this.snackBar.open(err.message || 'Erro ao fazer login', 'Fechar', {
          duration: 5000,
          panelClass: 'error-snackbar',
        });
      },
    });
  }
}
