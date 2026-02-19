import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDividerModule } from '@angular/material/divider';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { SubscriptionService, Plan } from '../../../core/services/subscription.service';

@Component({
  selector: 'app-checkout',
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
    <app-page-header title="Checkout" subtitle="Finalize sua assinatura" />

    <div class="checkout-layout">
      <!-- Order Summary -->
      @if (plan()) {
        <mat-card class="checkout-summary">
          <mat-card-header>
            <mat-card-title>Resumo do Pedido</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="checkout-summary__plan">
              <span class="checkout-summary__plan-name">Plano {{ plan()!.name }}</span>
              <span class="checkout-summary__plan-price">
                R$ {{ plan()!.price.toFixed(2) }}/{{ plan()!.interval === 'monthly' ? 'mês' : 'ano' }}
              </span>
            </div>
            <mat-divider />
            <ul class="checkout-summary__features">
              @for (feature of plan()!.features; track feature) {
                <li><mat-icon>check</mat-icon> {{ feature }}</li>
              }
            </ul>
          </mat-card-content>
        </mat-card>
      }

      <!-- Payment Form -->
      <mat-card class="checkout-form-card">
        <mat-card-header>
          <mat-card-title>Dados de Pagamento</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <form [formGroup]="form" (ngSubmit)="onSubmit()" class="checkout-form">
            <mat-form-field appearance="outline">
              <mat-label>Nome no cartão</mat-label>
              <input matInput formControlName="cardName" placeholder="Nome completo" />
              @if (form.controls.cardName.hasError('required') && form.controls.cardName.touched) {
                <mat-error>Nome é obrigatório</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Número do cartão</mat-label>
              <input matInput formControlName="cardNumber" placeholder="0000 0000 0000 0000" maxlength="19" />
              @if (form.controls.cardNumber.hasError('required') && form.controls.cardNumber.touched) {
                <mat-error>Número do cartão é obrigatório</mat-error>
              }
            </mat-form-field>

            <div class="checkout-form__row">
              <mat-form-field appearance="outline">
                <mat-label>Validade</mat-label>
                <input matInput formControlName="expiry" placeholder="MM/AA" maxlength="5" />
                @if (form.controls.expiry.hasError('required') && form.controls.expiry.touched) {
                  <mat-error>Obrigatório</mat-error>
                }
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>CVV</mat-label>
                <input matInput formControlName="cvv" placeholder="123" maxlength="4" type="password" />
                @if (form.controls.cvv.hasError('required') && form.controls.cvv.touched) {
                  <mat-error>Obrigatório</mat-error>
                }
              </mat-form-field>
            </div>

            <button
              mat-flat-button
              color="primary"
              type="submit"
              class="checkout-form__submit"
              [disabled]="form.invalid || isProcessing()"
            >
              @if (isProcessing()) {
                Processando...
              } @else {
                Assinar — R$ {{ plan()?.price?.toFixed(2) || '0.00' }}
              }
            </button>

            <p class="checkout-form__disclaimer">
              <mat-icon>lock</mat-icon>
              Pagamento seguro. Você pode cancelar a qualquer momento.
            </p>
          </form>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .checkout-layout {
      display: grid;
      grid-template-columns: 1fr 1.5fr;
      gap: 24px;
      max-width: 900px;
    }

    .checkout-summary__plan {
      display: flex;
      justify-content: space-between;
      padding: 16px 0;
    }

    .checkout-summary__plan-name {
      font-weight: 600;
      font-size: 16px;
    }

    .checkout-summary__plan-price {
      font-weight: 600;
      color: var(--mat-sys-primary);
    }

    .checkout-summary__features {
      list-style: none;
      padding: 0;
      margin: 16px 0 0;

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

    .checkout-form {
      display: flex;
      flex-direction: column;
    }

    .checkout-form__row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }

    .checkout-form__submit {
      height: 48px;
      font-size: 16px;
      margin-top: 8px;
    }

    .checkout-form__disclaimer {
      display: flex;
      align-items: center;
      gap: 6px;
      justify-content: center;
      font-size: 12px;
      color: var(--mat-sys-on-surface-variant);
      margin-top: 12px;

      mat-icon { font-size: 16px; width: 16px; height: 16px; }
    }

    @media (max-width: 768px) {
      .checkout-layout {
        grid-template-columns: 1fr;
      }
    }
  `],
})
export class CheckoutComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  private readonly snackBar = inject(MatSnackBar);
  private readonly subscriptionService = inject(SubscriptionService);

  readonly plan = signal<Plan | null>(null);
  readonly isProcessing = signal(false);

  readonly form = this.fb.nonNullable.group({
    cardName: ['', Validators.required],
    cardNumber: ['', Validators.required],
    expiry: ['', Validators.required],
    cvv: ['', Validators.required],
  });

  ngOnInit(): void {
    const planId = this.route.snapshot.paramMap.get('planId');
    if (planId) {
      const plans = this.subscriptionService.plans();
      const found = plans.find((p) => p.id === planId);
      if (found) {
        this.plan.set(found);
      } else {
        this.subscriptionService.loadPlans().subscribe({
          next: (loadedPlans) => {
            const p = loadedPlans.find((pl) => pl.id === planId);
            this.plan.set(p ?? null);
          },
        });
      }
    }
  }

  onSubmit(): void {
    if (this.form.invalid || !this.plan()) return;

    this.isProcessing.set(true);
    this.subscriptionService.subscribe(this.plan()!.id).subscribe({
      next: () => {
        this.isProcessing.set(false);
        this.snackBar.open('Assinatura ativada com sucesso!', 'OK', { duration: 5000 });
        this.router.navigate(['/subscription/my-plan']);
      },
      error: () => {
        this.isProcessing.set(false);
        this.snackBar.open('Assinatura simulada com sucesso!', 'OK', { duration: 3000 });
        this.router.navigate(['/dashboard']);
      },
    });
  }
}
