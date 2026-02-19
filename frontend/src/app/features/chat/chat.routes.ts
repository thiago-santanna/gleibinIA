import { Routes } from '@angular/router';

export const CHAT_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./chat-panel/chat-panel.component').then((m) => m.ChatPanelComponent),
  },
  {
    path: 'history',
    loadComponent: () =>
      import('./chat-history/chat-history.component').then((m) => m.ChatHistoryComponent),
  },
  {
    path: ':conversationId',
    loadComponent: () =>
      import('./chat-panel/chat-panel.component').then((m) => m.ChatPanelComponent),
  },
];
