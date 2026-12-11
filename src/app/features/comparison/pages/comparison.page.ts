import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { SelectModule } from 'primeng/select';

import { Employee } from '../../../core/models/employee.model';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state';
import { ErrorStateComponent } from '../../../shared/components/error-state/error-state';
import { LoadingStateComponent } from '../../../shared/components/loading-state/loading-state';
import { EmployeeComparisonResultsComponent } from '../components/employee-comparison-results/employee-comparison-results';
import { EmployeeComparisonData } from '../comparison.models';
import { ComparisonFacade } from '../data-access/comparison.facade';

interface EmployeeOption {
  label: string;
  value: number;
}

@Component({
  selector: 'app-comparison-page',
  imports: [
    EmptyStateComponent,
    EmployeeComparisonResultsComponent,
    ErrorStateComponent,
    FormsModule,
    LoadingStateComponent,
    SelectModule,
  ],
  templateUrl: './comparison.page.html',
})
export class ComparisonPageComponent implements OnInit {
  private readonly comparisonFacade = inject(ComparisonFacade);
  private readonly destroyRef = inject(DestroyRef);
  private employeeRequest: Subscription | undefined;
  private comparisonRequest: Subscription | undefined;

  employees: Employee[] = [];
  employeeOptions: EmployeeOption[] = [];
  firstEmployeeId: number | null = null;
  secondEmployeeId: number | null = null;
  firstComparison: EmployeeComparisonData | null = null;
  secondComparison: EmployeeComparisonData | null = null;
  loadingEmployees = true;
  loadingComparison = false;
  employeeError = '';
  comparisonError = '';

  get secondEmployeeOptions(): EmployeeOption[] {
    return this.employeeOptions.filter((option) => option.value !== this.firstEmployeeId);
  }

  ngOnInit(): void {
    this.loadEmployees();
  }

  loadEmployees(): void {
    this.employeeRequest?.unsubscribe();
    this.loadingEmployees = true;
    this.employeeError = '';

    this.employeeRequest = this.comparisonFacade
      .getEmployees()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (employees) => {
          this.employees = employees;
          this.employeeOptions = employees.map((employee) => ({
            label: `${employee.name} (${employee.employeeCode})`,
            value: employee.id,
          }));
          this.loadingEmployees = false;
        },
        error: (error: unknown) => {
          this.employeeError = this.getErrorMessage('Employees', error);
          this.loadingEmployees = false;
        },
      });
  }

  onFirstEmployeeChange(employeeId: number | null): void {
    this.firstEmployeeId = employeeId;

    if (employeeId !== null && employeeId === this.secondEmployeeId) {
      this.secondEmployeeId = null;
    }

    this.loadComparison();
  }

  onSecondEmployeeChange(employeeId: number | null): void {
    this.secondEmployeeId = employeeId;
    this.loadComparison();
  }

  retryComparison(): void {
    this.loadComparison();
  }

  private loadComparison(): void {
    this.comparisonRequest?.unsubscribe();
    this.firstComparison = null;
    this.secondComparison = null;
    this.comparisonError = '';

    if (this.firstEmployeeId === null || this.secondEmployeeId === null) {
      this.loadingComparison = false;
      return;
    }

    if (this.firstEmployeeId === this.secondEmployeeId) {
      this.comparisonError = 'Choose two different employees to compare.';
      this.loadingComparison = false;
      return;
    }

    const firstEmployee = this.employees.find(
      (employee) => employee.id === this.firstEmployeeId,
    );
    const secondEmployee = this.employees.find(
      (employee) => employee.id === this.secondEmployeeId,
    );

    if (!firstEmployee || !secondEmployee) {
      this.comparisonError = 'The selected employee could not be found.';
      this.loadingComparison = false;
      return;
    }

    this.loadingComparison = true;
    this.comparisonRequest = this.comparisonFacade
      .getComparisonData(firstEmployee, secondEmployee)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ first, second }) => {
          this.firstComparison = first;
          this.secondComparison = second;
          this.loadingComparison = false;
        },
        error: (error: unknown) => {
          this.comparisonError = this.getErrorMessage('Comparison data', error);
          this.loadingComparison = false;
        },
      });
  }

  private getErrorMessage(resource: string, error: unknown): string {
    if (error instanceof HttpErrorResponse || error instanceof Error) {
      return `${resource} could not be loaded: ${error.message}`;
    }

    return `${resource} could not be loaded because of an unexpected error.`;
  }
}
