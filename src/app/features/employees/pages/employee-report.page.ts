import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  Observable,
  Subject,
  catchError,
  distinctUntilChanged,
  map,
  of,
  startWith,
  switchMap,
} from 'rxjs';
import { TagModule } from 'primeng/tag';

import { getLatestAttendance } from '../../../core/domain/attendance-calculations';
import {
  getLatestPerformance,
  getMonthOverMonthChange,
  MonthOverMonthChange,
} from '../../../core/domain/performance-calculations';
import { getTaskTotals, TaskTotals } from '../../../core/domain/task-calculations';
import { getErrorDetail } from '../../../core/http/api-error';
import { Attendance } from '../../../core/models/attendance.model';
import { Department } from '../../../core/models/department.model';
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

type ReportState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | {
      status: 'ready';
      employee: Employee;
      performances: Performance[];
      latestPerformance: Performance | undefined;
      latestAttendance: Attendance | undefined;
      scoreChange: MonthOverMonthChange | undefined;
    };

type TasksState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; tasks: Task[]; totals: TaskTotals };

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
  private readonly reportRetry = new Subject<void>();
  private readonly tasksRetry = new Subject<void>();

  reportState: ReportState = { status: 'loading' };
  tasksState: TasksState = { status: 'loading' };
  departments: Department[] = [];

  protected getTaskStatusSeverity(status: Task['status']): 'success' | 'info' | 'warn' {
    if (status === 'Completed') {
      return 'success';
    }

    return status === 'In Progress' ? 'info' : 'warn';
  }

  ngOnInit(): void {
    this.employeeReportFacade
      .getDepartments()
      .pipe(
        catchError(() => of<Department[]>([])),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((departments) => (this.departments = departments));

    const employeeId$ = this.route.paramMap.pipe(
      map((params) => this.parseEmployeeId(params.get('id'))),
      distinctUntilChanged(),
    );

    employeeId$
      .pipe(
        switchMap((employeeId) =>
          employeeId === undefined
            ? of<ReportState>({
                status: 'error',
                message: 'The employee ID in this URL is invalid.',
              })
            : this.reportRetry.pipe(
                startWith(undefined),
                switchMap(() => this.loadReport(employeeId)),
              ),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((state) => (this.reportState = state));

    employeeId$
      .pipe(
        switchMap((employeeId) =>
          employeeId === undefined
            ? of<TasksState>({ status: 'ready', tasks: [], totals: getTaskTotals([]) })
            : this.tasksRetry.pipe(
                startWith(undefined),
                switchMap(() => this.loadTasks(employeeId)),
              ),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((state) => (this.tasksState = state));
  }

  retryReport(): void {
    this.reportRetry.next();
  }

  retryTasks(): void {
    this.tasksRetry.next();
  }

  private loadReport(employeeId: number): Observable<ReportState> {
    return this.employeeReportFacade.getRequiredData(employeeId).pipe(
      map(({ employee, performances, attendance }): ReportState => ({
        status: 'ready',
        employee,
        performances,
        latestPerformance: getLatestPerformance(performances),
        latestAttendance: getLatestAttendance(attendance),
        scoreChange: getMonthOverMonthChange(performances),
      })),
      catchError((error: unknown) =>
        of<ReportState>({
          status: 'error',
          message: `Employee report could not be loaded: ${getErrorDetail(error)}`,
        }),
      ),
      startWith<ReportState>({ status: 'loading' }),
    );
  }

  private loadTasks(employeeId: number): Observable<TasksState> {
    return this.employeeReportFacade.getTasks(employeeId).pipe(
      map((tasks): TasksState => ({ status: 'ready', tasks, totals: getTaskTotals(tasks) })),
      catchError((error: unknown) =>
        of<TasksState>({
          status: 'error',
          message: `Employee tasks could not be loaded: ${getErrorDetail(error)}`,
        }),
      ),
      startWith<TasksState>({ status: 'loading' }),
    );
  }

  private parseEmployeeId(rawId: string | null): number | undefined {
    if (!rawId || !/^\d+$/.test(rawId)) {
      return undefined;
    }

    const employeeId = Number(rawId);
    return Number.isSafeInteger(employeeId) && employeeId > 0 ? employeeId : undefined;
  }
}
