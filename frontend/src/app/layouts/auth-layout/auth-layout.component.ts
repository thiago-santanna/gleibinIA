import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-auth-layout',
  standalone: true,
  imports: [RouterOutlet],
  template: `
    <div class="auth-layout">
      <div class="auth-layout__card">
        <div class="auth-layout__logo">
          <img src="/favicon.ico" alt="Logo" class="auth-layout__logo-img" />
          <h1 class="auth-layout__title">TCC Platform</h1>
          <p class="auth-layout__subtitle">Crie seu TCC com inteligência artificial</p>
        </div>
        <router-outlet />
      </div>
    </div>
  `,
  styles: [`
    .auth-layout {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      background: linear-gradient(135deg, var(--mat-sys-primary) 0%, var(--mat-sys-tertiary) 100%);
      padding: 16px;
    }

    .auth-layout__card {
      background: var(--mat-sys-surface);
      border-radius: 24px;
      padding: 48px 40px;
      width: 100%;
      max-width: 460px;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
    }

    .auth-layout__logo {
      text-align: center;
      margin-bottom: 32px;
    }

    .auth-layout__logo-img {
      width: 64px;
      height: 64px;
      margin-bottom: 16px;
    }

    .auth-layout__title {
      margin: 0;
      font-size: 28px;
      font-weight: 600;
      color: var(--mat-sys-on-surface);
    }

    .auth-layout__subtitle {
      margin: 8px 0 0;
      font-size: 14px;
      color: var(--mat-sys-on-surface-variant);
    }

    @media (max-width: 480px) {
      .auth-layout__card {
        padding: 32px 24px;
        border-radius: 16px;
      }
    }
  `],
})
export class AuthLayoutComponent {}
