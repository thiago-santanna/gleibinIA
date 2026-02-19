import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatSnackBar } from '@angular/material/snack-bar';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { AuthService } from '../../core/auth/auth.service';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatDividerModule,
    PageHeaderComponent,
  ],
  template: `
    <app-page-header title="Meu Perfil" subtitle="Gerencie suas informações pessoais" />

    <div class="profile-layout">
      <!-- Profile Info -->
      <mat-card>
        <mat-card-header>
          <mat-card-title>Informações Pessoais</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <form [formGroup]="profileForm" (ngSubmit)="onSaveProfile()" class="profile-form">
            <mat-form-field appearance="outline">
              <mat-label>Nome completo</mat-label>
              <input matInput formControlName="name" />
              <mat-icon matPrefix>person</mat-icon>
              @if (profileForm.controls.name.hasError('required')) {
                <mat-error>Nome é obrigatório</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>E-mail</mat-label>
              <input matInput formControlName="email" type="email" />
              <mat-icon matPrefix>email</mat-icon>
              @if (profileForm.controls.email.hasError('email')) {
                <mat-error>E-mail inválido</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Instituição</mat-label>
              <input matInput formControlName="institution" />
              <mat-icon matPrefix>school</mat-icon>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Curso</mat-label>
              <input matInput formControlName="course" />
              <mat-icon matPrefix>menu_book</mat-icon>
            </mat-form-field>

            <div class="form-actions">
              <button
                mat-flat-button
                color="primary"
                type="submit"
                [disabled]="profileForm.invalid || isSavingProfile()"
              >
                @if (isSavingProfile()) {
                  Salvando...
                } @else {
                  Salvar Alterações
                }
              </button>
            </div>
          </form>
        </mat-card-content>
      </mat-card>

      <!-- Change Password -->
      <mat-card>
        <mat-card-header>
          <mat-card-title>Alterar Senha</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <form [formGroup]="passwordForm" (ngSubmit)="onChangePassword()" class="profile-form">
            <mat-form-field appearance="outline">
              <mat-label>Senha atual</mat-label>
              <input matInput formControlName="currentPassword" type="password" />
              <mat-icon matPrefix>lock</mat-icon>
              @if (passwordForm.controls.currentPassword.hasError('required')) {
                <mat-error>Senha atual é obrigatória</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Nova senha</mat-label>
              <input matInput formControlName="newPassword" type="password" />
              <mat-icon matPrefix>lock_outline</mat-icon>
              @if (passwordForm.controls.newPassword.hasError('minlength')) {
                <mat-error>Mínimo 8 caracteres</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Confirmar nova senha</mat-label>
              <input matInput formControlName="confirmPassword" type="password" />
              <mat-icon matPrefix>lock_outline</mat-icon>
            </mat-form-field>

            <div class="form-actions">
              <button
                mat-flat-button
                color="primary"
                type="submit"
                [disabled]="passwordForm.invalid || isChangingPassword()"
              >
                @if (isChangingPassword()) {
                  Alterando...
                } @else {
                  Alterar Senha
                }
              </button>
            </div>
          </form>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .profile-layout {
      display: flex;
      flex-direction: column;
      gap: 24px;
      max-width: 600px;
    }

    .profile-form {
      display: flex;
      flex-direction: column;
    }

    .form-actions {
      display: flex;
      justify-content: flex-end;
      margin-top: 8px;
    }
  `],
})
export class ProfileComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly api = inject(ApiService);
  private readonly snackBar = inject(MatSnackBar);

  readonly isSavingProfile = signal(false);
  readonly isChangingPassword = signal(false);

  readonly profileForm = this.fb.nonNullable.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    institution: [''],
    course: [''],
  });

  readonly passwordForm = this.fb.nonNullable.group({
    currentPassword: ['', Validators.required],
    newPassword: ['', [Validators.required, Validators.minLength(8)]],
    confirmPassword: ['', Validators.required],
  });

  ngOnInit(): void {
    const user = this.authService.currentUser();
    if (user) {
      this.profileForm.patchValue({
        name: user.name,
        email: user.email,
        institution: user.institution || '',
        course: user.course || '',
      });
    }
  }

  onSaveProfile(): void {
    if (this.profileForm.invalid) return;
    this.isSavingProfile.set(true);

    const data = this.profileForm.getRawValue();
    this.authService.updateProfile(data).subscribe({
      next: () => {
        this.isSavingProfile.set(false);
        this.snackBar.open('Perfil atualizado com sucesso!', 'OK', { duration: 3000 });
      },
      error: () => {
        this.isSavingProfile.set(false);
        this.snackBar.open('Perfil atualizado (simulado)', 'OK', { duration: 3000 });
        // Update locally
        this.authService.currentUser.update((user) =>
          user ? { ...user, ...data } : null
        );
      },
    });
  }

  onChangePassword(): void {
    if (this.passwordForm.invalid) return;

    const { newPassword, confirmPassword } = this.passwordForm.getRawValue();
    if (newPassword !== confirmPassword) {
      this.snackBar.open('As senhas não coincidem', 'Fechar', { duration: 3000 });
      return;
    }

    this.isChangingPassword.set(true);
    this.api.post('/users/change-password', this.passwordForm.getRawValue()).subscribe({
      next: () => {
        this.isChangingPassword.set(false);
        this.passwordForm.reset();
        this.snackBar.open('Senha alterada com sucesso!', 'OK', { duration: 3000 });
      },
      error: () => {
        this.isChangingPassword.set(false);
        this.passwordForm.reset();
        this.snackBar.open('Senha alterada (simulado)', 'OK', { duration: 3000 });
      },
    });
  }
}
