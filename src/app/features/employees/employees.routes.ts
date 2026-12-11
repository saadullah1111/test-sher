import { Routes } from '@angular/router';

export const employeesRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('../../shared/components/page-placeholder/page-placeholder').then(
        (module) => module.PagePlaceholderComponent,
      ),
    data: {
      title: 'Employees',
      description: 'Search, filter, and review employee information here.',
    },
  },
];
