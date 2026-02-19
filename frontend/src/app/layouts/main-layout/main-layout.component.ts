import { Component, inject, signal, viewChild } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { MatSidenavModule, MatSidenav } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { AuthService } from '../../core/auth/auth.service';

interface NavItem {
  label: string;
  icon: string;
  route: string;
}

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatSidenavModule,
    MatToolbarModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
    MatDividerModule,
  ],
  template: `
    <mat-sidenav-container class="main-layout">
      <mat-sidenav
        #sidenav
        [mode]="isMobile() ? 'over' : 'side'"
        [opened]="!isMobile()"
        class="main-layout__sidenav"
      >
        <div class="main-layout__sidenav-header">
          <img src="/favicon.ico" alt="Logo" class="main-layout__logo" />
          <span class="main-layout__brand">TCC Platform</span>
        </div>

        <mat-divider />

        <mat-nav-list>
          @for (item of navItems; track item.route) {
            <a
              mat-list-item
              [routerLink]="item.route"
              routerLinkActive="active-link"
              (click)="isMobile() && sidenav.close()"
            >
              <mat-icon matListItemIcon>{{ item.icon }}</mat-icon>
              <span matListItemTitle>{{ item.label }}</span>
            </a>
          }
        </mat-nav-list>

        <div class="main-layout__sidenav-footer">
          <mat-divider />
          <mat-nav-list>
            <a mat-list-item (click)="onLogout()">
              <mat-icon matListItemIcon>logout</mat-icon>
              <span matListItemTitle>Sair</span>
            </a>
          </mat-nav-list>
        </div>
      </mat-sidenav>

      <mat-sidenav-content class="main-layout__content">
        <mat-toolbar color="primary" class="main-layout__toolbar">
          @if (isMobile()) {
            <button mat-icon-button (click)="sidenav.toggle()">
              <mat-icon>menu</mat-icon>
            </button>
          }

          <span class="main-layout__toolbar-spacer"></span>

          <button mat-icon-button [matMenuTriggerFor]="userMenu">
            <mat-icon>account_circle</mat-icon>
          </button>

          <mat-menu #userMenu="matMenu">
            <div class="main-layout__user-info">
              <strong>{{ authService.currentUser()?.name }}</strong>
              <small>{{ authService.currentUser()?.email }}</small>
            </div>
            <mat-divider />
            <button mat-menu-item routerLink="/profile">
              <mat-icon>person</mat-icon>
              <span>Meu Perfil</span>
            </button>
            <button mat-menu-item routerLink="/subscription/my-plan">
              <mat-icon>card_membership</mat-icon>
              <span>Minha Assinatura</span>
            </button>
            <mat-divider />
            <button mat-menu-item (click)="onLogout()">
              <mat-icon>logout</mat-icon>
              <span>Sair</span>
            </button>
          </mat-menu>
        </mat-toolbar>

        <main class="main-layout__page">
          <router-outlet />
        </main>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: [`
    .main-layout {
      height: 100vh;
    }

    .main-layout__sidenav {
      width: 260px;
      background: var(--mat-sys-surface-container);
      display: flex;
      flex-direction: column;
    }

    .main-layout__sidenav-header {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 20px 16px;
    }

    .main-layout__logo {
      width: 36px;
      height: 36px;
    }

    .main-layout__brand {
      font-size: 18px;
      font-weight: 600;
      color: var(--mat-sys-on-surface);
    }

    .main-layout__sidenav-footer {
      margin-top: auto;
    }

    .active-link {
      background: var(--mat-sys-secondary-container) !important;
      color: var(--mat-sys-on-secondary-container) !important;
      border-radius: 12px;
      margin: 4px 8px;
    }

    .main-layout__content {
      display: flex;
      flex-direction: column;
    }

    .main-layout__toolbar {
      position: sticky;
      top: 0;
      z-index: 100;
    }

    .main-layout__toolbar-spacer {
      flex: 1;
    }

    .main-layout__page {
      flex: 1;
      padding: 24px;
      overflow-y: auto;
    }

    .main-layout__user-info {
      padding: 12px 16px;
      display: flex;
      flex-direction: column;
      gap: 4px;

      strong {
        font-size: 14px;
      }

      small {
        font-size: 12px;
        color: var(--mat-sys-on-surface-variant);
      }
    }

    @media (max-width: 768px) {
      .main-layout__page {
        padding: 16px;
      }
    }
  `],
})
export class MainLayoutComponent {
  readonly authService = inject(AuthService);
  private readonly breakpointObserver = inject(BreakpointObserver);
  private readonly router = inject(Router);

  readonly sidenav = viewChild<MatSidenav>('sidenav');
  readonly isMobile = signal(false);

  readonly navItems: NavItem[] = [
    { label: 'Dashboard', icon: 'dashboard', route: '/dashboard' },
    { label: 'Meus Projetos', icon: 'folder', route: '/projects' },
    { label: 'Chat com IA', icon: 'chat', route: '/chat' },
    { label: 'Assinatura', icon: 'card_membership', route: '/subscription/plans' },
  ];

  constructor() {
    this.breakpointObserver
      .observe([Breakpoints.Handset])
      .subscribe((result) => {
        this.isMobile.set(result.matches);
      });
  }

  onLogout(): void {
    this.authService.logout();
  }
}
