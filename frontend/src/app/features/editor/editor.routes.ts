import { Routes } from '@angular/router';

export const EDITOR_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./editor-page/editor-page.component').then((m) => m.EditorPageComponent),
  },
];
