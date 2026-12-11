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
      import('./pages/employee-report.page').then(
        (module) => module.EmployeeReportPageComponent,
      ),
  },
];
