import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject } from '@angular/core';
import { forkJoin } from 'rxjs';

import { DepartmentApiService } from '../../../core/data-access/department-api.service';
import { EmployeeApiService } from '../../../core/data-access/employee-api.service';
import { PerformanceApiService } from '../../../core/data-access/performance-api.service';
import { getEmployeeCountsByDepartment } from '../../../core/domain/employee-calculations';
import {
  getAverageLatestScore,
  getLatestPerformance,
  getTopPerformers,
} from '../../../core/domain/performance-calculations';
import { Department } from '../../../core/models/department.model';
import { Employee } from '../../../core/models/employee.model';
import { Performance } from '../../../core/models/performance.model';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state';
import { ErrorStateComponent } from '../../../shared/components/error-state/error-state';
import { LoadingStateComponent } from '../../../shared/components/loading-state/loading-state';
import { DashboardDepartmentsComponent } from '../components/dashboard-departments/dashboard-departments';
import { DashboardMetricsComponent } from '../components/dashboard-metrics/dashboard-metrics';
import { DashboardTopPerformersComponent } from '../components/dashboard-top-performers/dashboard-top-performers';
import { DashboardDepartmentSummary, DashboardTopPerformer } from '../dashboard.models';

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
  private readonly employeeApi = inject(EmployeeApiService);
  private readonly performanceApi = inject(PerformanceApiService);
  private readonly departmentApi = inject(DepartmentApiService);

  employees: Employee[] = [];
  performances: Performance[] = [];
  departments: Department[] = [];
  loading = true;
  errorMessage = '';

  get activeEmployeeCount(): number {
    return this.employees.filter((employee) => employee.status === 'Active').length;
  }

  get averageScore(): number | undefined {
    return getAverageLatestScore(this.employees, this.performances);
  }

  get topPerformers(): DashboardTopPerformer[] {
    return getTopPerformers(this.employees, this.performances).flatMap((employee) => {
      const latest = this.findLatestPerformanceForEmployee(employee.id);

      return latest
        ? [
            {
              employeeId: employee.id,
              name: employee.name,
              designation: employee.designation,
              score: latest.score,
            },
          ]
        : [];
    });
  }

  get departmentSummaries(): DashboardDepartmentSummary[] {
    const employeeCounts = getEmployeeCountsByDepartment(this.employees);

    return this.departments.map((department) => {
      const employeeCount = employeeCounts[department.id] ?? 0;

      return {
        id: department.id,
        name: department.name,
        employeeCount,
        percentage: this.employees.length ? (employeeCount / this.employees.length) * 100 : 0,
      };
    });
  }

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.loading = true;
    this.errorMessage = '';

    forkJoin({
      employees: this.employeeApi.getEmployees(),
      performances: this.performanceApi.getAllPerformance(),
      departments: this.departmentApi.getDepartments(),
    }).subscribe({
      next: ({ employees, performances, departments }) => {
        this.employees = employees;
        this.performances = performances;
        this.departments = departments;
        this.loading = false;
      },
      error: (error: unknown) => {
        this.errorMessage = this.getErrorMessage(error);
        this.loading = false;
      },
    });
  }

  private findLatestPerformanceForEmployee(employeeId: number): Performance | undefined {
    const employeeRecords = this.performances.filter((record) => record.employeeId === employeeId);

    return getLatestPerformance(employeeRecords);
  }

  private getErrorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      return `Dashboard data could not be loaded: ${error.message}`;
    }

    if (error instanceof Error) {
      return `Dashboard data could not be loaded: ${error.message}`;
    }

    return 'Dashboard data could not be loaded because of an unexpected error.';
  }
}
