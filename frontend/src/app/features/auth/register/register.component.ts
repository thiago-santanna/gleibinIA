import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-register',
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
      <h2 class="auth-form__heading">Criar sua conta</h2>

      <mat-form-field appearance="outline" class="auth-form__field">
        <mat-label>Nome completo</mat-label>
        <input matInput formControlName="name" placeholder="Seu nome" />
        <mat-icon matPrefix>person</mat-icon>
        @if (form.controls.name.hasError('required') && form.controls.name.touched) {
          <mat-error>Nome é obrigatório</mat-error>
        }
        @if (form.controls.name.hasError('minlength') && form.controls.name.touched) {
          <mat-error>Nome deve ter pelo menos 3 caracteres</mat-error>
        }
      </mat-form-field>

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
        <mat-label>Instituição</mat-label>
        <input matInput formControlName="institution" placeholder="Universidade / Faculdade" />
        <mat-icon matPrefix>school</mat-icon>
      </mat-form-field>

      <mat-form-field appearance="outline" class="auth-form__field">
        <mat-label>Curso</mat-label>
        <input matInput formControlName="course" placeholder="Ex: Ciência da Computação" />
        <mat-icon matPrefix>menu_book</mat-icon>
      </mat-form-field>

      <mat-form-field appearance="outline" class="auth-form__field">
        <mat-label>Senha</mat-label>
        <input
          matInput
          formControlName="password"
          [type]="hidePassword() ? 'password' : 'text'"
          placeholder="Mínimo 8 caracteres"
        />
        <mat-icon matPrefix>lock</mat-icon>
        <button mat-icon-button matSuffix type="button" (click)="hidePassword.set(!hidePassword())">
          <mat-icon>{{ hidePassword() ? 'visibility_off' : 'visibility' }}</mat-icon>
        </button>
        @if (form.controls.password.hasError('required') && form.controls.password.touched) {
          <mat-error>Senha é obrigatória</mat-error>
        }
        @if (form.controls.password.hasError('minlength') && form.controls.password.touched) {
          <mat-error>Senha deve ter pelo menos 8 caracteres</mat-error>
        }
      </mat-form-field>

      <mat-form-field appearance="outline" class="auth-form__field">
        <mat-label>Confirmar senha</mat-label>
        <input
          matInput
          formControlName="confirmPassword"
          [type]="hidePassword() ? 'password' : 'text'"
          placeholder="Repita a senha"
        />
        <mat-icon matPrefix>lock_outline</mat-icon>
        @if (form.controls.confirmPassword.hasError('required') && form.controls.confirmPassword.touched) {
          <mat-error>Confirmação é obrigatória</mat-error>
        }
        @if (form.hasError('passwordMismatch') && form.controls.confirmPassword.touched) {
          <mat-error>As senhas não coincidem</mat-error>
        }
      </mat-form-field>

      <button
        mat-flat-button
        color="primary"
        type="submit"
        class="auth-form__submit"
        [disabled]="form.invalid || authService.isLoading()"
      >
        @if (authService.isLoading()) {
          Criando conta...
        } @else {
          Criar conta
        }
      </button>

      <p class="auth-form__footer">
        Já tem uma conta?
        <a routerLink="/auth/login" class="auth-form__link">Entrar</a>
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
      margin: 8px 0 16px;
    }

    .auth-form__footer {
      text-align: center;
      font-size: 14px;
      color: var(--mat-sys-on-surface-variant);
    }
  `],
})
export class RegisterComponent {
  readonly authService = inject(AuthService);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  readonly hidePassword = signal(true);

  readonly form = this.fb.nonNullable.group(
    {
      name: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      institution: [''],
      course: [''],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', [Validators.required]],
    },
    { validators: [this.passwordMatchValidator] }
  );

  onSubmit(): void {
    if (this.form.invalid) return;

    const { name, email, password, institution, course } = this.form.getRawValue();
    this.authService.register({ name, email, password, institution, course }).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: (err) => {
        this.snackBar.open(err.message || 'Erro ao criar conta', 'Fechar', {
          duration: 5000,
          panelClass: 'error-snackbar',
        });
      },
    });
  }

  private passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password')?.value;
    const confirm = control.get('confirmPassword')?.value;
    return password === confirm ? null : { passwordMismatch: true };
  }
}
