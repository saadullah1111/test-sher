import { TestBed } from '@angular/core/testing';
import { Subject, of } from 'rxjs';

import { Employee } from '../../../core/models/employee.model';
import { ComparisonFacade, EmployeeComparisonResult } from '../data-access/comparison.facade';
import { ComparisonPageComponent } from './comparison.page';

function createEmployee(id: number): Employee {
  return {
    id,
    employeeCode: `EMP-${id}`,
    name: `Employee ${id}`,
    email: `employee${id}@example.com`,
    departmentId: 1,
    designation: 'Developer',
    joiningDate: '2024-01-01',
    status: 'Active',
    manager: 'Manager',
  };
}

function createResult(first: Employee, second: Employee): EmployeeComparisonResult {
  return {
    first: { employee: first, performances: [], attendance: [] },
    second: { employee: second, performances: [], attendance: [] },
  };
}

describe('ComparisonPageComponent', () => {
  const employees = [createEmployee(101), createEmployee(102), createEmployee(103)];
  let facade: jasmine.SpyObj<ComparisonFacade>;
  let component: ComparisonPageComponent;

  beforeEach(() => {
    facade = jasmine.createSpyObj<ComparisonFacade>('ComparisonFacade', [
      'getEmployees',
      'getComparisonData',
    ]);
    facade.getEmployees.and.returnValue(of(employees));

    TestBed.configureTestingModule({
      imports: [ComparisonPageComponent],
      providers: [{ provide: ComparisonFacade, useValue: facade }],
    });

    const fixture = TestBed.createComponent(ComparisonPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('does not offer the first employee as the second choice and clears a duplicate', () => {
    component.onSecondEmployeeChange(102);
    component.onFirstEmployeeChange(102);

    expect(component.secondEmployeeId).toBeNull();
    expect(component.secondEmployeeOptions.map((option) => option.value)).toEqual([101, 103]);
    expect(component.comparisonState.status).toBe('idle');
  });

  it('ignores a slow response for a selection that was replaced', () => {
    const staleResponse = new Subject<EmployeeComparisonResult>();
    facade.getComparisonData.and.returnValues(
      staleResponse.asObservable(),
      of(createResult(employees[0], employees[2])),
    );

    component.onFirstEmployeeChange(101);
    component.onSecondEmployeeChange(102);
    expect(component.comparisonState.status).toBe('loading');

    component.onSecondEmployeeChange(103);
    staleResponse.next(createResult(employees[0], employees[1]));

    expect(component.comparisonState.status).toBe('ready');
    if (component.comparisonState.status === 'ready') {
      expect(component.comparisonState.second.employee.id).toBe(103);
    }
  });
});
