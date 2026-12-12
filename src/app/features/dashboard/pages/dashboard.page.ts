import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { getErrorDetail } from '../../../core/http/api-error';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state';
import { ErrorStateComponent } from '../../../shared/components/error-state/error-state';
import { LoadingStateComponent } from '../../../shared/components/loading-state/loading-state';
import { DashboardDepartmentsComponent } from '../components/dashboard-departments/dashboard-departments';
import { DashboardMetricsComponent } from '../components/dashboard-metrics/dashboard-metrics';
import { DashboardTopPerformersComponent } from '../components/dashboard-top-performers/dashboard-top-performers';
import { DashboardFacade } from '../data-access/dashboard.facade';
import { DashboardSummary } from '../domain/dashboard-summary';

@Component({
  selector: 'app-dashboard-page',
  imports: [
    DashboardDepartmentsComponent,
    DashboardMetricsComponent,
    DashboardTopPerformersComponent,
    EmptyStateComponent,
    ErrorStateComponent,
    LoadingStateComponent,
  ],
  templateUrl: './dashboard.page.html',
})
export class DashboardPageComponent implements OnInit {
  private readonly dashboardFacade = inject(DashboardFacade);
  private readonly destroyRef = inject(DestroyRef);

  summary: DashboardSummary | null = null;
  loading = true;
  errorMessage = '';

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.loading = true;
    this.errorMessage = '';

    this.dashboardFacade
      .getDashboard()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (summary) => {
          this.summary = summary;
          this.loading = false;
        },
        error: (error: unknown) => {
          this.errorMessage = `Dashboard data could not be loaded: ${getErrorDetail(error)}`;
          this.loading = false;
        },
      });
  }
}
