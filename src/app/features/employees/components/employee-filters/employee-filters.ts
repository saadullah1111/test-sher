import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  EventEmitter,
  Input,
  Output,
  inject,
} from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';

import { Department } from '../../../../core/models/department.model';
import { EmployeeStatus } from '../../../../core/models/employee.model';
import {
  EmployeeListFilters,
  EmployeeScoreRange,
  EmployeeSort,
} from '../../../../core/domain/employee-filtering';

@Component({
  selector: 'app-employee-filters',
  imports: [ButtonModule, InputTextModule, ReactiveFormsModule, SelectModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './employee-filters.html',
})
export class EmployeeFiltersComponent {
  private readonly destroyRef = inject(DestroyRef);

  @Input() departments: Department[] = [];
  @Output() filtersChange = new EventEmitter<Partial<EmployeeListFilters>>();
  @Output() sortChange = new EventEmitter<EmployeeSort>();

  readonly searchControl = new FormControl('', { nonNullable: true });
  readonly departmentControl = new FormControl<number | null>(null);
  readonly statusControl = new FormControl<EmployeeStatus | null>(null);
  readonly scoreRangeControl = new FormControl<EmployeeScoreRange | null>(null);
  readonly sortByControl = new FormControl<'name' | 'score'>('name', { nonNullable: true });
  readonly sortDirectionControl = new FormControl<'asc' | 'desc'>('asc', { nonNullable: true });

  readonly statusOptions: { label: string; value: EmployeeStatus }[] = [
    { label: 'Active', value: 'Active' },
    { label: 'On Leave', value: 'On Leave' },
    { label: 'Inactive', value: 'Inactive' },
  ];

  readonly scoreRangeOptions: { label: string; value: EmployeeScoreRange }[] = [
    { label: 'Below 60', value: 'below-60' },
    { label: '60 to 79', value: '60-79' },
    { label: '80 and above', value: '80-plus' },
  ];

  readonly sortOptions = [
    { label: 'Name', value: 'name' as const },
    { label: 'Performance score', value: 'score' as const },
  ];

  constructor() {
    this.searchControl.valueChanges
      .pipe(debounceTime(350), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe((query) => this.filtersChange.emit({ query }));

    this.departmentControl.valueChanges
      .pipe(distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe((departmentId) => this.filtersChange.emit({ departmentId }));

    this.statusControl.valueChanges
      .pipe(distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe((status) => this.filtersChange.emit({ status }));

    this.scoreRangeControl.valueChanges
      .pipe(distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe((scoreRange) => this.filtersChange.emit({ scoreRange }));

    this.sortByControl.valueChanges
      .pipe(distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.emitSort());
  }

  toggleSortDirection(): void {
    this.sortDirectionControl.setValue(
      this.sortDirectionControl.value === 'asc' ? 'desc' : 'asc',
    );
    this.emitSort();
  }

  resetFilters(): void {
    this.searchControl.setValue('', { emitEvent: false });
    this.departmentControl.setValue(null, { emitEvent: false });
    this.statusControl.setValue(null, { emitEvent: false });
    this.scoreRangeControl.setValue(null, { emitEvent: false });
    this.sortByControl.setValue('name', { emitEvent: false });
    this.sortDirectionControl.setValue('asc', { emitEvent: false });

    this.filtersChange.emit({
      query: '',
      departmentId: null,
      status: null,
      scoreRange: null,
    });
    this.emitSort();
  }

  private emitSort(): void {
    this.sortChange.emit({
      by: this.sortByControl.value,
      direction: this.sortDirectionControl.value,
    });
  }
}
