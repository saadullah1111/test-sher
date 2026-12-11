import { of } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { Department } from '../../../core/models/department.model';
import { Employee } from '../../../core/models/employee.model';
import { Performance } from '../../../core/models/performance.model';
import { EmployeeListFacade } from '../data-access/employee-list.facade';
import { EmployeeListPageComponent } from './employee-list.page';

describe('EmployeeListPageComponent', () => {
  const employees: Employee[] = [
    {
      id: 101,
      employeeCode: 'EMP-101',
      name: 'Ali Raza',
      email: 'ali@example.com',
      departmentId: 1,
      designation: 'Developer',
      joiningDate: '2022-03-14',
      status: 'Active',
      manager: 'Manager',
    },
  ];
  const departments: Department[] = [{ id: 1, name: 'IT', head: 'Manager' }];
  const performances: Performance[] = [
    {
      id: 1,
      employeeId: 101,
      month: '2026-09',
      score: 90,
      tasksCompleted: 30,
      tasksPending: 2,
      lateSubmissions: 0,
    },
  ];

  beforeEach(async () => {
    const employeeListFacade = jasmine.createSpyObj<EmployeeListFacade>('EmployeeListFacade', [
      'getListData',
    ]);
    employeeListFacade.getListData.and.returnValue(of({ employees, departments, performances }));

    await TestBed.configureTestingModule({
      imports: [EmployeeListPageComponent],
      providers: [
        provideRouter([]),
        { provide: EmployeeListFacade, useValue: employeeListFacade },
      ],
    }).compileComponents();
  });

  it('shows employee data enriched with department and latest score', () => {
    const fixture = TestBed.createComponent(EmployeeListPageComponent);
    fixture.detectChanges();

    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';

    expect(text).toContain('Ali Raza');
    expect(text).toContain('EMP-101');
    expect(text).toContain('IT');
    expect(text).toContain('90');
    expect(text).toContain('Active');
  });
});
