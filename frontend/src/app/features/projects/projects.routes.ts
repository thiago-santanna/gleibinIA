import { Routes } from '@angular/router';

export const PROJECTS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./project-list/project-list.component').then((m) => m.ProjectListComponent),
  },
  {
    path: 'new',
    loadComponent: () =>
      import('./project-form/project-form.component').then((m) => m.ProjectFormComponent),
  },
  {
    path: ':id',
    loadComponent: () =>
      import('./project-detail/project-detail.component').then((m) => m.ProjectDetailComponent),
  },
  {
    path: ':id/edit',
    loadComponent: () =>
      import('./project-form/project-form.component').then((m) => m.ProjectFormComponent),
  },
  {
    path: ':id/chat',
    loadComponent: () =>
      import('../chat/chat-panel/chat-panel.component').then((m) => m.ChatPanelComponent),
  },
  {
    path: ':id/editor',
    loadComponent: () =>
      import('../editor/editor-page/editor-page.component').then((m) => m.EditorPageComponent),
  },
];
