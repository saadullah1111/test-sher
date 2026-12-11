import { Routes } from '@angular/router';

export const dashboardRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('../../shared/components/page-placeholder/page-placeholder').then(
        (module) => module.PagePlaceholderComponent,
      ),
    data: {
      title: 'Dashboard',
      description: 'Dashboard metrics and department summaries will appear here.',
    },
  },
];
