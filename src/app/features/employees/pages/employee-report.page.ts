import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Subscription, distinctUntilChanged, map } from 'rxjs';
import { TagModule } from 'primeng/tag';

import { getLatestAttendance } from '../../../core/domain/attendance-calculations';
import {
  getLatestPerformance,
  getMonthOverMonthChange,
  MonthOverMonthChange,
} from '../../../core/domain/performance-calculations';
import { Attendance } from '../../../core/models/attendance.model';
import { Employee } from '../../../core/models/employee.model';
import { Performance } from '../../../core/models/performance.model';
import { Task } from '../../../core/models/task.model';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state';
import { ErrorStateComponent } from '../../../shared/components/error-state/error-state';
import { LoadingStateComponent } from '../../../shared/components/loading-state/loading-state';
import { EmployeeDocumentsComponent } from '../../documents/components/employee-documents/employee-documents';
import { EmployeePerformanceChartComponent } from '../components/employee-performance-chart/employee-performance-chart';
import { EmployeeReportOverviewComponent } from '../components/employee-report-overview/employee-report-overview';
import { EmployeeReportFacade } from '../data-access/employee-report.facade';

@Component({
  selector: 'app-employee-report-page',
  imports: [
    EmptyStateComponent,
    ErrorStateComponent,
    EmployeePerformanceChartComponent,
    EmployeeDocumentsComponent,
    EmployeeReportOverviewComponent,
    LoadingStateComponent,
    RouterLink,
    TagModule,
  ],
  templateUrl: './employee-report.page.html',
})
export class EmployeeReportPageComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly employeeReportFacade = inject(EmployeeReportFacade);
  private readonly route = inject(ActivatedRoute);
  private reportSubscription: Subscription | undefined;
  private tasksSubscription: Subscription | undefined;
  private currentEmployeeId: number | undefined;

  employee: Employee | null = null;
  performances: Performance[] = [];
  latestPerformance: Performance | undefined;
  latestAttendance: Attendance | undefined;
  scoreChange: MonthOverMonthChange | undefined = undefined;
  tasks: Task[] = [];
  loading = true;
  tasksLoading = true;
  errorMessage = '';
  tasksErrorMessage = '';

  protected getTaskStatusSeverity(status: Task['status']): 'success' | 'info' | 'warn' {
    if (status === 'Completed') {
      return 'success';
    }

    return status === 'In Progress' ? 'info' : 'warn';
  }

  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        map((params) => params.get('id')),
        distinctUntilChanged(),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((rawId) => this.loadEmployee(rawId));
  }

  retryReport(): void {
    if (this.currentEmployeeId !== undefined) {
      this.loadRequiredData(this.currentEmployeeId);
    }
  }

  retryTasks(): void {
    if (this.currentEmployeeId !== undefined) {
      this.loadTasks(this.currentEmployeeId);
    }
  }

  private loadEmployee(rawId: string | null): void {
    this.reportSubscription?.unsubscribe();
    this.tasksSubscription?.unsubscribe();
    this.resetState();

    this.currentEmployeeId = this.parseEmployeeId(rawId);

    if (this.currentEmployeeId === undefined) {
      this.errorMessage = 'The employee ID in this URL is invalid.';
      this.loading = false;
      this.tasksLoading = false;
      return;
    }

    this.loadRequiredData(this.currentEmployeeId);
    this.loadTasks(this.currentEmployeeId);
  }

  private loadRequiredData(employeeId: number): void {
    this.reportSubscription?.unsubscribe();
    this.loading = true;
    this.errorMessage = '';
    this.employee = null;
    this.performances = [];
    this.latestPerformance = undefined;
    this.latestAttendance = undefined;
    this.scoreChange = undefined;

    this.reportSubscription = this.employeeReportFacade
      .getRequiredData(employeeId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ employee, performances, attendance }) => {
          this.employee = employee;
          this.performances = performances;
          this.latestPerformance = getLatestPerformance(performances);
          this.latestAttendance = getLatestAttendance(attendance);
          this.scoreChange = getMonthOverMonthChange(performances);
          this.loading = false;
        },
        error: (error: unknown) => {
          this.errorMessage = this.getErrorMessage('Employee report', error);
          this.loading = false;
        },
      });
  }

  private loadTasks(employeeId: number): void {
    this.tasksSubscription?.unsubscribe();
    this.tasksLoading = true;
    this.tasksErrorMessage = '';
    this.tasks = [];

    this.tasksSubscription = this.employeeReportFacade
      .getTasks(employeeId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (tasks) => {
          this.tasks = tasks;
          this.tasksLoading = false;
        },
        error: (error: unknown) => {
          this.tasksErrorMessage = this.getErrorMessage('Employee tasks', error);
          this.tasksLoading = false;
        },
      });
  }

  private resetState(): void {
    this.currentEmployeeId = undefined;
    this.employee = null;
    this.performances = [];
    this.latestPerformance = undefined;
    this.latestAttendance = undefined;
    this.scoreChange = undefined;
    this.tasks = [];
    this.loading = true;
    this.tasksLoading = true;
    this.errorMessage = '';
    this.tasksErrorMessage = '';
  }

  private parseEmployeeId(rawId: string | null): number | undefined {
    if (!rawId || !/^\d+$/.test(rawId)) {
      return undefined;
    }

    const employeeId = Number(rawId);
    return Number.isSafeInteger(employeeId) && employeeId > 0 ? employeeId : undefined;
  }

  private getErrorMessage(resource: string, error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      return `${resource} could not be loaded: ${error.message}`;
    }

    if (error instanceof Error) {
      return `${resource} could not be loaded: ${error.message}`;
    }

    return `${resource} could not be loaded because of an unexpected error.`;
  }
}
