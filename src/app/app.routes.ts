import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./core/layout/app-shell/app-shell').then((module) => module.AppShellComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadChildren: () =>
          import('./features/dashboard/dashboard.routes').then((module) => module.dashboardRoutes),
      },
      {
        path: 'employees',
        loadChildren: () =>
          import('./features/employees/employees.routes').then((module) => module.employeesRoutes),
      },
      {
        path: 'comparison',
        loadChildren: () =>
          import('./features/comparison/comparison.routes').then(
            (module) => module.comparisonRoutes,
          ),
      },
      { path: '**', redirectTo: 'dashboard' },
    ],
  },
];
