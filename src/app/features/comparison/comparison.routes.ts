import { Routes } from '@angular/router';

export const comparisonRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/comparison.page').then(
        (module) => module.ComparisonPageComponent,
      ),
  },
];
