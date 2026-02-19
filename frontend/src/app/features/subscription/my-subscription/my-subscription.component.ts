import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { DatePipe } from '@angular/common';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { SubscriptionService } from '../../../core/services/subscription.service';

@Component({
  selector: 'app-my-subscription',
  standalone: true,
  imports: [
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatDividerModule,
    MatChipsModule,
    DatePipe,
    PageHeaderComponent,
    LoadingSpinnerComponent,
  ],
  template: `
    <app-page-header title="Minha Assinatura" subtitle="Gerencie seu plano atual" />

    @if (subscriptionService.isLoading()) {
      <app-loading-spinner />
    } @else if (subscriptionService.currentSubscription(); as sub) {
      <div class="subscription-layout">
        <mat-card class="subscription-card">
          <mat-card-header>
            <mat-card-title>Plano {{ sub.plan.name }}</mat-card-title>
            <mat-chip [class]="'status-' + sub.status">
              {{ getStatusLabel(sub.status) }}
            </mat-chip>
          </mat-card-header>
          <mat-card-content>
            <div class="subscription-info">
              <div class="info-row">
                <span class="info-label">Preço</span>
                <span class="info-value">
                  R$ {{ sub.plan.price.toFixed(2) }}/{{ sub.plan.interval === 'monthly' ? 'mês' : 'ano' }}
                </span>
              </div>
              <div class="info-row">
                <span class="info-label">Início</span>
                <span class="info-value">{{ sub.startDate | date:'dd/MM/yyyy' }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Renovação</span>
                <span class="info-value">{{ sub.endDate | date:'dd/MM/yyyy' }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Renovação automática</span>
                <span class="info-value">{{ sub.autoRenew ? 'Sim' : 'Não' }}</span>
              </div>
            </div>

            <mat-divider />

            <h4>Recursos do plano:</h4>
            <ul class="plan-features">
              @for (feature of sub.plan.features; track feature) {
                <li><mat-icon>check_circle</mat-icon> {{ feature }}</li>
              }
            </ul>
          </mat-card-content>
          <mat-card-actions>
            <button mat-stroked-button routerLink="/subscription/plans">
              <mat-icon>upgrade</mat-icon> Alterar Plano
            </button>
            @if (sub.status === 'active') {
              <button mat-button color="warn" (click)="onCancel()">
                Cancelar Assinatura
              </button>
            }
          </mat-card-actions>
        </mat-card>
      </div>
    } @else {
      <mat-card class="no-subscription">
        <mat-card-content>
          <mat-icon class="no-sub-icon">credit_card_off</mat-icon>
          <h3>Você não possui uma assinatura ativa</h3>
          <p>Escolha um plano para desbloquear todos os recursos da plataforma.</p>
          <button mat-flat-button color="primary" routerLink="/subscription/plans">
            <mat-icon>shopping_cart</mat-icon> Ver Planos
          </button>
        </mat-card-content>
      </mat-card>
    }
  `,
  styles: [`
    .subscription-layout {
      max-width: 600px;
    }

    .subscription-card mat-card-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .subscription-info {
      padding: 16px 0;
    }

    .info-row {
      display: flex;
      justify-content: space-between;
      padding: 8px 0;
    }

    .info-label {
      color: var(--mat-sys-on-surface-variant);
      font-size: 14px;
    }

    .info-value {
      font-weight: 500;
    }

    .plan-features {
      list-style: none;
      padding: 0;

      li {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 4px 0;
        font-size: 14px;

        mat-icon {
          font-size: 18px;
          width: 18px;
          height: 18px;
          color: #10b981;
        }
      }
    }

    .status-active { background: #d1fae5 !important; color: #065f46 !important; }
    .status-cancelled { background: #fee2e2 !important; color: #991b1b !important; }
    .status-expired { background: #e5e7eb !important; color: #374151 !important; }
    .status-trial { background: #fef3c7 !important; color: #92400e !important; }

    .no-subscription {
      text-align: center;
      padding: 48px;

      .no-sub-icon {
        font-size: 64px;
        width: 64px;
        height: 64px;
        color: var(--mat-sys-on-surface-variant);
        opacity: 0.5;
      }

      h3 { margin: 16px 0 8px; }
      p { color: var(--mat-sys-on-surface-variant); margin-bottom: 24px; }
    }

    mat-divider { margin: 16px 0 !important; }
  `],
})
export class MySubscriptionComponent implements OnInit {
  readonly subscriptionService = inject(SubscriptionService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  ngOnInit(): void {
    this.subscriptionService.loadCurrentSubscription().subscribe({
      error: () => {
        // Mock
        this.subscriptionService.currentSubscription.set({
          id: '1',
          planId: 'pro',
          plan: {
            id: 'pro',
            name: 'Pro',
            description: 'O mais popular',
            price: 29.90,
            currency: 'BRL',
            interval: 'monthly',
            features: [
              '5 projetos de TCC',
              '100 mensagens de IA por dia',
              'Exportação em PDF e DOCX',
              'Editor completo',
              'Sugestões de IA avançadas',
            ],
            maxProjects: 5,
            maxMessagesPerDay: 100,
            highlighted: true,
          },
          status: 'active',
          startDate: new Date().toISOString(),
          endDate: new Date(Date.now() + 30 * 86400000).toISOString(),
          autoRenew: true,
        });
      },
    });
  }

  getStatusLabel(status: string): string {
    const map: Record<string, string> = {
      active: 'Ativo',
      cancelled: 'Cancelado',
      expired: 'Expirado',
      trial: 'Teste',
    };
    return map[status] || status;
  }

  onCancel(): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Cancelar Assinatura',
        message: 'Tem certeza que deseja cancelar? Você perderá acesso aos recursos premium ao final do período.',
        confirmText: 'Cancelar Assinatura',
        confirmColor: 'warn',
      },
    });

    dialogRef.afterClosed().subscribe((confirmed) => {
      if (confirmed) {
        this.subscriptionService.cancelSubscription().subscribe({
          next: () => this.snackBar.open('Assinatura cancelada', 'OK', { duration: 5000 }),
          error: () => {
            this.subscriptionService.currentSubscription.set(null);
            this.snackBar.open('Assinatura cancelada (simulado)', 'OK', { duration: 3000 });
          },
        });
      }
    });
  }
}
