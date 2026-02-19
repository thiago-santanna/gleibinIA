import { Injectable, inject, signal, computed } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { ApiService } from './api.service';

export interface Plan {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  interval: 'monthly' | 'yearly';
  features: string[];
  maxProjects: number;
  maxMessagesPerDay: number;
  highlighted: boolean;
}

export interface Subscription {
  id: string;
  planId: string;
  plan: Plan;
  status: 'active' | 'cancelled' | 'expired' | 'trial';
  startDate: string;
  endDate: string;
  autoRenew: boolean;
}

@Injectable({ providedIn: 'root' })
export class SubscriptionService {
  private readonly api = inject(ApiService);

  readonly plans = signal<Plan[]>([]);
  readonly currentSubscription = signal<Subscription | null>(null);
  readonly isLoading = signal(false);

  readonly currentPlan = computed(() => {
    const sub = this.currentSubscription();
    return sub?.plan ?? null;
  });

  loadPlans(): Observable<Plan[]> {
    this.isLoading.set(true);
    return this.api.get<Plan[]>('/plans').pipe(
      tap({
        next: (plans) => {
          this.plans.set(plans);
          this.isLoading.set(false);
        },
        error: () => this.isLoading.set(false),
      })
    );
  }

  loadCurrentSubscription(): Observable<Subscription> {
    return this.api.get<Subscription>('/subscriptions/current').pipe(
      tap((sub) => this.currentSubscription.set(sub))
    );
  }

  subscribe(planId: string): Observable<Subscription> {
    return this.api.post<Subscription>('/subscriptions', { planId }).pipe(
      tap((sub) => this.currentSubscription.set(sub))
    );
  }

  cancelSubscription(): Observable<void> {
    return this.api.delete<void>('/subscriptions/current').pipe(
      tap(() => this.currentSubscription.set(null))
    );
  }
}
