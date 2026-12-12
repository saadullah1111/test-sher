import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { AttendanceApiService } from '../../../core/data-access/attendance-api.service';
import { DepartmentApiService } from '../../../core/data-access/department-api.service';
import { EmployeeApiService } from '../../../core/data-access/employee-api.service';
import { PerformanceApiService } from '../../../core/data-access/performance-api.service';
import { TaskApiService } from '../../../core/data-access/task-api.service';
import { Attendance } from '../../../core/models/attendance.model';
import { Employee } from '../../../core/models/employee.model';
import { Performance } from '../../../core/models/performance.model';
import { Task } from '../../../core/models/task.model';
import { EmployeeReportFacade } from './employee-report.facade';

describe('EmployeeReportFacade', () => {
  const employee: Employee = {
    id: 101,
    employeeCode: 'EMP-101',
    name: 'Ali Raza',
    email: 'ali.raza@example.com',
    departmentId: 1,
    designation: 'Senior Frontend Developer',
    joiningDate: '2022-03-14',
    status: 'Active',
    manager: 'Usman Khalid',
  };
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
  const attendance: Attendance[] = [
    {
      id: 1,
      employeeId: 101,
      month: '2026-09',
      workingDays: 22,
      presentDays: 21,
      lateDays: 1,
      attendancePercentage: 95.45,
    },
  ];
  const tasks: Task[] = [
    {
      id: 1001,
      employeeId: 101,
      title: 'Implement dashboard filters',
      status: 'Completed',
      priority: 'High',
      dueDate: '2026-09-12',
    },
  ];

  let facade: EmployeeReportFacade;
  let employeeApi: jasmine.SpyObj<EmployeeApiService>;
  let performanceApi: jasmine.SpyObj<PerformanceApiService>;
  let attendanceApi: jasmine.SpyObj<AttendanceApiService>;
  let taskApi: jasmine.SpyObj<TaskApiService>;
  let departmentApi: jasmine.SpyObj<DepartmentApiService>;

  beforeEach(() => {
    departmentApi = jasmine.createSpyObj<DepartmentApiService>('DepartmentApiService', [
      'getDepartments',
    ]);
    departmentApi.getDepartments.and.returnValue(of([{ id: 1, name: 'IT', head: 'Head' }]));

    employeeApi = jasmine.createSpyObj<EmployeeApiService>('EmployeeApiService', [
      'getEmployeeById',
    ]);
    performanceApi = jasmine.createSpyObj<PerformanceApiService>('PerformanceApiService', [
      'getForEmployee',
    ]);
    attendanceApi = jasmine.createSpyObj<AttendanceApiService>('AttendanceApiService', [
      'getForEmployee',
    ]);
    taskApi = jasmine.createSpyObj<TaskApiService>('TaskApiService', ['getForEmployee']);

    employeeApi.getEmployeeById.and.returnValue(of(employee));
    performanceApi.getForEmployee.and.returnValue(of(performances));
    attendanceApi.getForEmployee.and.returnValue(of(attendance));
    taskApi.getForEmployee.and.returnValue(of(tasks));

    TestBed.configureTestingModule({
      providers: [
        EmployeeReportFacade,
        { provide: EmployeeApiService, useValue: employeeApi },
        { provide: PerformanceApiService, useValue: performanceApi },
        { provide: AttendanceApiService, useValue: attendanceApi },
        { provide: TaskApiService, useValue: taskApi },
        { provide: DepartmentApiService, useValue: departmentApi },
      ],
    });

    facade = TestBed.inject(EmployeeReportFacade);
  });

  it('loads required report data from all three APIs together', () => {
    let result:
      | { employee: Employee; performances: Performance[]; attendance: Attendance[] }
      | undefined;

    facade.getRequiredData(101).subscribe((data) => (result = data));

    expect(employeeApi.getEmployeeById).toHaveBeenCalledOnceWith(101);
    expect(performanceApi.getForEmployee).toHaveBeenCalledOnceWith(101);
    expect(attendanceApi.getForEmployee).toHaveBeenCalledOnceWith(101);
    expect(taskApi.getForEmployee).not.toHaveBeenCalled();
    expect(departmentApi.getDepartments).not.toHaveBeenCalled();
    expect(result).toEqual({ employee, performances, attendance });
  });

  it('loads tasks through a separate request', () => {
    let result: Task[] | undefined;

    facade.getTasks(101).subscribe((data) => (result = data));

    expect(taskApi.getForEmployee).toHaveBeenCalledOnceWith(101);
    expect(employeeApi.getEmployeeById).not.toHaveBeenCalled();
    expect(performanceApi.getForEmployee).not.toHaveBeenCalled();
    expect(attendanceApi.getForEmployee).not.toHaveBeenCalled();
    expect(result).toEqual(tasks);
  });
});
