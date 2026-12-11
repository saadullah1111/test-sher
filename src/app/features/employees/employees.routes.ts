import { Routes } from '@angular/router';

export const employeesRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/employee-list.page').then((module) => module.EmployeeListPageComponent),
  },
  {
    path: ':id',
    loadComponent: () =>
      import('../../shared/components/page-placeholder/page-placeholder').then(
        (module) => module.PagePlaceholderComponent,
      ),
    data: {
      title: 'Employee report',
      description: 'The detailed employee report will be implemented in the next feature step.',
    },
  },
];
