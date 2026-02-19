import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { CurrencyPipe } from '@angular/common';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { SubscriptionService, Plan } from '../../../core/services/subscription.service';

@Component({
  selector: 'app-plans',
  standalone: true,
  imports: [
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatDividerModule,
    CurrencyPipe,
    PageHeaderComponent,
    LoadingSpinnerComponent,
  ],
  template: `
    <app-page-header
      title="Planos"
      subtitle="Escolha o plano ideal para suas necessidades"
    />

    @if (subscriptionService.isLoading()) {
      <app-loading-spinner />
    } @else {
      <div class="plans-grid">
        @for (plan of subscriptionService.plans(); track plan.id) {
          <mat-card class="plan-card" [class.plan-card--highlighted]="plan.highlighted">
            @if (plan.highlighted) {
              <div class="plan-card__badge">Mais popular</div>
            }
            <mat-card-header>
              <mat-card-title>{{ plan.name }}</mat-card-title>
              <mat-card-subtitle>{{ plan.description }}</mat-card-subtitle>
            </mat-card-header>

            <mat-card-content>
              <div class="plan-card__price">
                <span class="plan-card__currency">R$</span>
                <span class="plan-card__amount">{{ plan.price }}</span>
                <span class="plan-card__interval">/{{ plan.interval === 'monthly' ? 'mês' : 'ano' }}</span>
              </div>

              <mat-divider />

              <ul class="plan-card__features">
                @for (feature of plan.features; track feature) {
                  <li>
                    <mat-icon>check_circle</mat-icon>
                    {{ feature }}
                  </li>
                }
              </ul>

              <div class="plan-card__limits">
                <span><strong>{{ plan.maxProjects }}</strong> projetos</span>
                <span><strong>{{ plan.maxMessagesPerDay }}</strong> mensagens/dia</span>
              </div>
            </mat-card-content>

            <mat-card-actions>
              <button
                mat-flat-button
                color="primary"
                class="plan-card__button"
                (click)="onSelectPlan(plan)"
              >
                {{ isCurrentPlan(plan) ? 'Plano Atual' : 'Assinar' }}
              </button>
            </mat-card-actions>
          </mat-card>
        }
      </div>
    }
  `,
  styles: [`
    .plans-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 24px;
      max-width: 1000px;
    }

    .plan-card {
      position: relative;
      text-align: center;
      padding: 24px;
      transition: transform 0.2s;

      &:hover { transform: translateY(-4px); }

      &--highlighted {
        border: 2px solid var(--mat-sys-primary);
      }
    }

    .plan-card__badge {
      position: absolute;
      top: -12px;
      left: 50%;
      transform: translateX(-50%);
      background: var(--mat-sys-primary);
      color: var(--mat-sys-on-primary);
      padding: 4px 16px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 600;
    }

    .plan-card__price {
      display: flex;
      align-items: baseline;
      justify-content: center;
      gap: 2px;
      padding: 24px 0;
    }

    .plan-card__currency {
      font-size: 20px;
      font-weight: 500;
    }

    .plan-card__amount {
      font-size: 48px;
      font-weight: 700;
      color: var(--mat-sys-primary);
    }

    .plan-card__interval {
      font-size: 14px;
      color: var(--mat-sys-on-surface-variant);
    }

    .plan-card__features {
      list-style: none;
      padding: 0;
      margin: 16px 0;
      text-align: left;

      li {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 6px 0;
        font-size: 14px;

        mat-icon {
          color: #10b981;
          font-size: 20px;
          width: 20px;
          height: 20px;
        }
      }
    }

    .plan-card__limits {
      display: flex;
      justify-content: center;
      gap: 24px;
      padding: 12px 0;
      font-size: 13px;
      color: var(--mat-sys-on-surface-variant);
    }

    .plan-card__button {
      width: 100%;
    }

    mat-divider { margin: 0 !important; }
  `],
})
export class PlansComponent implements OnInit {
  readonly subscriptionService = inject(SubscriptionService);
  private readonly router = inject(Router);

  ngOnInit(): void {
    this.subscriptionService.loadPlans().subscribe({
      error: () => {
        // Mock plans
        this.subscriptionService.plans.set([
          {
            id: 'free',
            name: 'Gratuito',
            description: 'Para começar',
            price: 0,
            currency: 'BRL',
            interval: 'monthly',
            features: [
              '1 projeto de TCC',
              '10 mensagens de IA por dia',
              'Exportação em PDF',
              'Estrutura básica do TCC',
            ],
            maxProjects: 1,
            maxMessagesPerDay: 10,
            highlighted: false,
          },
          {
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
              'Suporte prioritário',
            ],
            maxProjects: 5,
            maxMessagesPerDay: 100,
            highlighted: true,
          },
          {
            id: 'premium',
            name: 'Premium',
            description: 'Para profissionais',
            price: 59.90,
            currency: 'BRL',
            interval: 'monthly',
            features: [
              'Projetos ilimitados',
              'Mensagens ilimitadas',
              'Todos os formatos de exportação',
              'Editor avançado com IA inline',
              'Formatação ABNT automática',
              'Suporte 24/7',
              'API de integração',
            ],
            maxProjects: 999,
            maxMessagesPerDay: 9999,
            highlighted: false,
          },
        ]);
      },
    });
    this.subscriptionService.loadCurrentSubscription().subscribe({ error: () => {} });
  }

  isCurrentPlan(plan: Plan): boolean {
    return this.subscriptionService.currentSubscription()?.planId === plan.id;
  }

  onSelectPlan(plan: Plan): void {
    if (this.isCurrentPlan(plan)) return;
    this.router.navigate(['/subscription/checkout', plan.id]);
  }
}
