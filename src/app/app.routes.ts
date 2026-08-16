import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./speaking/pages/speaking-page/speaking-page').then(m => m.SpeakingPage)
  },
  { path: '**', redirectTo: '' }
];
