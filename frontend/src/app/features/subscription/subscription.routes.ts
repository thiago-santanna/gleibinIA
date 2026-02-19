import { Routes } from '@angular/router';

export const SUBSCRIPTION_ROUTES: Routes = [
  {
    path: 'plans',
    loadComponent: () =>
      import('./plans/plans.component').then((m) => m.PlansComponent),
  },
  {
    path: 'checkout/:planId',
    loadComponent: () =>
      import('./checkout/checkout.component').then((m) => m.CheckoutComponent),
  },
  {
    path: 'my-plan',
    loadComponent: () =>
      import('./my-subscription/my-subscription.component').then((m) => m.MySubscriptionComponent),
  },
  {
    path: '',
    redirectTo: 'plans',
    pathMatch: 'full',
  },
];
