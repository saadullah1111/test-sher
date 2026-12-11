import { Routes } from '@angular/router';

export const comparisonRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('../../shared/components/page-placeholder/page-placeholder').then(
        (module) => module.PagePlaceholderComponent,
      ),
    data: {
      title: 'Employee comparison',
      description: "Compare two employees' performance and attendance here.",
    },
  },
];
