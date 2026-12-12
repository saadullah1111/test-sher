import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Observable, Subject, catchError, map, of, startWith, switchMap } from 'rxjs';
import { SelectModule } from 'primeng/select';

import { getErrorDetail } from '../../../core/http/api-error';
import { Employee } from '../../../core/models/employee.model';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state';
import { ErrorStateComponent } from '../../../shared/components/error-state/error-state';
import { LoadingStateComponent } from '../../../shared/components/loading-state/loading-state';
import { EmployeeComparisonResultsComponent } from '../components/employee-comparison-results/employee-comparison-results';
import { EmployeeComparisonData } from '../models/comparison.model';
import { ComparisonFacade } from '../data-access/comparison.facade';

interface EmployeeOption {
  label: string;
  value: number;
}

type ComparisonState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; first: EmployeeComparisonData; second: EmployeeComparisonData };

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
  private readonly comparisonRequest = new Subject<void>();

  employees: Employee[] = [];
  employeeOptions: EmployeeOption[] = [];
  comparisonState: ComparisonState = { status: 'idle' };
  firstEmployeeId: number | null = null;
  secondEmployeeId: number | null = null;
  loadingEmployees = true;
  employeeError = '';

  get secondEmployeeOptions(): EmployeeOption[] {
    return this.employeeOptions.filter((option) => option.value !== this.firstEmployeeId);
  }

  ngOnInit(): void {
    this.loadEmployees();

    this.comparisonRequest
      .pipe(
        switchMap(() => this.loadComparison()),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((state) => (this.comparisonState = state));
  }

  retryComparison(): void {
    this.comparisonRequest.next();
  }

  onFirstEmployeeChange(employeeId: number | null): void {
    this.firstEmployeeId = employeeId;

    if (employeeId !== null && employeeId === this.secondEmployeeId) {
      this.secondEmployeeId = null;
    }

    this.comparisonRequest.next();
  }

  onSecondEmployeeChange(employeeId: number | null): void {
    this.secondEmployeeId = employeeId;
    this.comparisonRequest.next();
  }

  loadEmployees(): void {
    this.loadingEmployees = true;
    this.employeeError = '';

    this.comparisonFacade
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
          this.employeeError = `Employees could not be loaded: ${getErrorDetail(error)}`;
          this.loadingEmployees = false;
        },
      });
  }

  private loadComparison(): Observable<ComparisonState> {
    if (this.firstEmployeeId === null || this.secondEmployeeId === null) {
      return of({ status: 'idle' });
    }

    if (this.firstEmployeeId === this.secondEmployeeId) {
      return of({ status: 'error', message: 'Choose two different employees to compare.' });
    }

    const firstEmployee = this.employees.find((employee) => employee.id === this.firstEmployeeId);
    const secondEmployee = this.employees.find((employee) => employee.id === this.secondEmployeeId);

    if (!firstEmployee || !secondEmployee) {
      return of({ status: 'error', message: 'The selected employee could not be found.' });
    }

    return this.comparisonFacade.getComparisonData(firstEmployee, secondEmployee).pipe(
      map(({ first, second }): ComparisonState => ({ status: 'ready', first, second })),
      catchError((error: unknown) =>
        of<ComparisonState>({
          status: 'error',
          message: `Comparison data could not be loaded: ${getErrorDetail(error)}`,
        }),
      ),
      startWith<ComparisonState>({ status: 'loading' }),
    );
  }
}
