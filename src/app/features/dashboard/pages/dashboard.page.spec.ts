import { of, throwError } from 'rxjs';
import { TestBed } from '@angular/core/testing';

import { DepartmentApiService } from '../../../core/data-access/department-api.service';
import { EmployeeApiService } from '../../../core/data-access/employee-api.service';
import { PerformanceApiService } from '../../../core/data-access/performance-api.service';
import { Department } from '../../../core/models/department.model';
import { Employee } from '../../../core/models/employee.model';
import { Performance } from '../../../core/models/performance.model';
import { DashboardPageComponent } from './dashboard.page';

describe('DashboardPageComponent', () => {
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
    {
      id: 102,
      employeeCode: 'EMP-102',
      name: 'Sara Ahmed',
      email: 'sara@example.com',
      departmentId: 2,
      designation: 'HR Executive',
      joiningDate: '2023-01-09',
      status: 'Active',
      manager: 'Manager',
    },
    {
      id: 103,
      employeeCode: 'EMP-103',
      name: 'Zain Abbas',
      email: 'zain@example.com',
      departmentId: 1,
      designation: 'Recruiter',
      joiningDate: '2022-05-17',
      status: 'Inactive',
      manager: 'Manager',
    },
  ];

  const performances: Performance[] = [
    {
      id: 1,
      employeeId: 101,
      month: '2026-08',
      score: 80,
      tasksCompleted: 30,
      tasksPending: 2,
      lateSubmissions: 0,
    },
    {
      id: 2,
      employeeId: 101,
      month: '2026-09',
      score: 90,
      tasksCompleted: 32,
      tasksPending: 1,
      lateSubmissions: 0,
    },
    {
      id: 3,
      employeeId: 102,
      month: '2026-09',
      score: 80,
      tasksCompleted: 20,
      tasksPending: 3,
      lateSubmissions: 1,
    },
    {
      id: 4,
      employeeId: 103,
      month: '2026-09',
      score: 100,
      tasksCompleted: 40,
      tasksPending: 0,
      lateSubmissions: 0,
    },
  ];

  const departments: Department[] = [
    { id: 1, name: 'IT', head: 'Manager' },
    { id: 2, name: 'Human Resources', head: 'Manager' },
  ];

  let employeeApi: jasmine.SpyObj<EmployeeApiService>;
  let performanceApi: jasmine.SpyObj<PerformanceApiService>;
  let departmentApi: jasmine.SpyObj<DepartmentApiService>;

  beforeEach(async () => {
    employeeApi = jasmine.createSpyObj<EmployeeApiService>('EmployeeApiService', ['getEmployees']);
    performanceApi = jasmine.createSpyObj<PerformanceApiService>('PerformanceApiService', [
      'getAllPerformance',
    ]);
    departmentApi = jasmine.createSpyObj<DepartmentApiService>('DepartmentApiService', [
      'getDepartments',
    ]);

    employeeApi.getEmployees.and.returnValue(of(employees));
    performanceApi.getAllPerformance.and.returnValue(of(performances));
    departmentApi.getDepartments.and.returnValue(of(departments));

    await TestBed.configureTestingModule({
      imports: [DashboardPageComponent],
      providers: [
        { provide: EmployeeApiService, useValue: employeeApi },
        { provide: PerformanceApiService, useValue: performanceApi },
        { provide: DepartmentApiService, useValue: departmentApi },
      ],
    }).compileComponents();
  });

  it('shows dashboard metrics calculated from API data', () => {
    const fixture = TestBed.createComponent(DashboardPageComponent);
    fixture.detectChanges();

    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';

    expect(text).toContain('3');
    expect(text).toContain('2');
    expect(text).toContain('85.0');
    expect(text).toContain('Ali Raza');
    expect(text).toContain('IT');
  });

  it('shows an error and retry option when dashboard data fails to load', () => {
    employeeApi.getEmployees.and.returnValue(throwError(() => new Error('API unavailable')));

    const fixture = TestBed.createComponent(DashboardPageComponent);
    fixture.detectChanges();

    const alert = (fixture.nativeElement as HTMLElement).querySelector('[role="alert"]');

    expect(alert?.textContent).toContain('API unavailable');
    expect(alert?.textContent).toContain('Try again');
  });
});
