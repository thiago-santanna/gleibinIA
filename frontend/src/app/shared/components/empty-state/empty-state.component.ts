import { Component } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  template: `
    <div class="empty-state">
      <ng-content select="[icon]" />
      <ng-content select="[title]" />
      <ng-content select="[description]" />
      <ng-content select="[action]" />
    </div>
  `,
  styles: [`
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 64px 24px;
      text-align: center;
      color: var(--mat-sys-on-surface-variant);

      ::ng-deep mat-icon {
        font-size: 64px;
        width: 64px;
        height: 64px;
        margin-bottom: 16px;
        opacity: 0.5;
      }

      ::ng-deep h3 {
        margin: 0 0 8px;
        font-size: 20px;
        font-weight: 500;
        color: var(--mat-sys-on-surface);
      }

      ::ng-deep p {
        margin: 0 0 24px;
        font-size: 14px;
        max-width: 400px;
      }
    }
  `],
})
export class EmptyStateComponent {}
