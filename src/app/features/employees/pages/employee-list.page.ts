import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { sortEmployees } from '../../../core/domain/employee-calculations';
import {
  EmployeeListFilters,
  EmployeeSort,
  filterEmployees,
} from '../../../core/domain/employee-filtering';
import { getLatestValidScore } from '../../../core/domain/performance-calculations';
import { Department } from '../../../core/models/department.model';
import { Employee } from '../../../core/models/employee.model';
import { Performance } from '../../../core/models/performance.model';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state';
import { ErrorStateComponent } from '../../../shared/components/error-state/error-state';
import { LoadingStateComponent } from '../../../shared/components/loading-state/loading-state';
import { EmployeeFiltersComponent } from '../components/employee-filters/employee-filters';
import { EmployeeTableComponent } from '../components/employee-table/employee-table';
import { EmployeeListFacade } from '../data-access/employee-list.facade';
import { EmployeeListRow } from '../models/employee-list-row.model';

@Component({
  selector: 'app-employee-list-page',
  imports: [
    EmptyStateComponent,
    EmployeeFiltersComponent,
    EmployeeTableComponent,
    ErrorStateComponent,
    LoadingStateComponent,
  ],
  templateUrl: './employee-list.page.html',
})
export class EmployeeListPageComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly employeeListFacade = inject(EmployeeListFacade);

  employees: Employee[] = [];
  departments: Department[] = [];
  performances: Performance[] = [];
  filters: EmployeeListFilters = {
    query: '',
    departmentId: null,
    status: null,
    scoreRange: null,
  };
  rows: EmployeeListRow[] = [];
  sort: EmployeeSort = { by: 'name', direction: 'asc' };
  loading = true;
  errorMessage = '';
  first = 0;

  private updateRows(): void {
    const filteredEmployees = filterEmployees(this.employees, this.performances, this.filters);
    const sortedEmployees = sortEmployees(
      filteredEmployees,
      this.performances,
      this.sort.by,
      this.sort.direction,
    );

    this.rows = sortedEmployees.map((employee) => ({
      employee,
      departmentName:
        this.departments.find((department) => department.id === employee.departmentId)?.name ??
        'Unknown',
      latestScore: getLatestValidScore(employee.id, this.performances),
    }));
  }

  ngOnInit(): void {
    this.loadEmployees();
  }

  loadEmployees(): void {
    this.loading = true;
    this.errorMessage = '';

    this.employeeListFacade
      .getListData()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ employees, departments, performances }) => {
          this.employees = employees;
          this.departments = departments;
          this.performances = performances;
          this.updateRows();
          this.loading = false;
        },
        error: (error: unknown) => {
          this.errorMessage = this.getErrorMessage(error);
          this.loading = false;
        },
      });
  }

  updateFilters(filters: Partial<EmployeeListFilters>): void {
    this.filters = { ...this.filters, ...filters };
    this.first = 0;
    this.updateRows();
  }

  updateSort(sort: EmployeeSort): void {
    this.sort = sort;
    this.first = 0;
    this.updateRows();
  }

  private getErrorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      return `Employee data could not be loaded: ${error.message}`;
    }

    if (error instanceof Error) {
      return `Employee data could not be loaded: ${error.message}`;
    }

    return 'Employee data could not be loaded because of an unexpected error.';
  }
}
