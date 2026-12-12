import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, ParamMap, convertToParamMap, provideRouter } from '@angular/router';
import { BehaviorSubject, Subject, of, throwError } from 'rxjs';

import { Attendance } from '../../../core/models/attendance.model';
import { DocumentApiService } from '../../../core/data-access/document-api.service';
import { Employee } from '../../../core/models/employee.model';
import { Performance } from '../../../core/models/performance.model';
import { Task } from '../../../core/models/task.model';
import { EmployeeReportCoreData, EmployeeReportFacade } from '../data-access/employee-report.facade';
import { EmployeeReportPageComponent } from './employee-report.page';

describe('EmployeeReportPageComponent', () => {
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
      month: '2026-08',
      score: 88,
      tasksCompleted: 42,
      tasksPending: 5,
      lateSubmissions: 2,
    },
    {
      id: 2,
      employeeId: 101,
      month: '2026-09',
      score: 91,
      tasksCompleted: 46,
      tasksPending: 3,
      lateSubmissions: 1,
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
  const task: Task = {
    id: 1001,
    employeeId: 101,
    title: 'Implement dashboard filters',
    status: 'Completed',
    priority: 'High',
    dueDate: '2026-09-12',
  };
  const report: EmployeeReportCoreData = { employee, performances, attendance };

  let routeParams: BehaviorSubject<ParamMap>;
  let facade: jasmine.SpyObj<EmployeeReportFacade>;
  let documentApi: jasmine.SpyObj<DocumentApiService>;

  beforeEach(async () => {
    routeParams = new BehaviorSubject(convertToParamMap({ id: '101' }));
    documentApi = jasmine.createSpyObj<DocumentApiService>('DocumentApiService', [
      'getForEmployee',
      'createDocument',
      'deleteDocument',
    ]);
    documentApi.getForEmployee.and.returnValue(of([]));
    documentApi.createDocument.and.returnValue(
      of({
        id: 1,
        employeeId: 101,
        fileName: 'report.pdf',
        size: 10,
        mimeType: 'application/pdf',
        uploadedAt: '2026-09-30T00:00:00.000Z',
      }),
    );
    documentApi.deleteDocument.and.returnValue(of(undefined));
    facade = jasmine.createSpyObj<EmployeeReportFacade>('EmployeeReportFacade', [
      'getRequiredData',
      'getTasks',
      'getDepartments',
    ]);
    facade.getDepartments.and.returnValue(of([{ id: 1, name: 'IT', head: 'Head' }]));

    await TestBed.configureTestingModule({
      imports: [EmployeeReportPageComponent],
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { paramMap: routeParams.asObservable() } },
        { provide: EmployeeReportFacade, useValue: facade },
        { provide: DocumentApiService, useValue: documentApi },
      ],
    }).compileComponents();
  });

  it('renders the employee summary and task list', () => {
    facade.getRequiredData.and.returnValue(of(report));
    facade.getTasks.and.returnValue(of([task]));

    const fixture = TestBed.createComponent(EmployeeReportPageComponent);
    fixture.detectChanges();

    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';

    expect(text).toContain('Ali Raza');
    expect(text).toContain('91');
    expect(text).toContain('Implement dashboard filters');
    expect(text).toContain('Listed tasks:');
    expect(text).toContain('1 completed');
    expect(text).toContain('0 pending');
  });

  it('shows the department name, and falls back to the ID when departments fail to load', () => {
    facade.getRequiredData.and.returnValue(of(report));
    facade.getTasks.and.returnValue(of([]));

    const named = TestBed.createComponent(EmployeeReportPageComponent);
    named.detectChanges();
    expect((named.nativeElement as HTMLElement).textContent).toContain('IT');

    facade.getDepartments.and.returnValue(throwError(() => new Error('Departments unavailable')));

    const fallback = TestBed.createComponent(EmployeeReportPageComponent);
    fallback.detectChanges();
    const text = (fallback.nativeElement as HTMLElement).textContent ?? '';

    expect(text).toContain('Ali Raza');
    expect(text).toContain('ID 1');
    expect(facade.getRequiredData).toHaveBeenCalledTimes(2);
  });

  it('keeps task errors separate and retries tasks without reloading the report', () => {
    facade.getRequiredData.and.returnValue(of(report));
    facade.getTasks.and.returnValues(
      throwError(() => new Error('Task service unavailable')),
      of([task]),
    );

    const fixture = TestBed.createComponent(EmployeeReportPageComponent);
    fixture.detectChanges();

    let text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Employee tasks could not be loaded: Task service unavailable');
    expect(text).toContain('Ali Raza');

    const retryButton = (fixture.nativeElement as HTMLElement).querySelector('button');
    retryButton?.click();
    fixture.detectChanges();

    text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(facade.getRequiredData).toHaveBeenCalledTimes(1);
    expect(facade.getTasks).toHaveBeenCalledTimes(2);
    expect(text).toContain('Implement dashboard filters');
  });

  it('retries the core report after a request failure', () => {
    facade.getRequiredData.and.returnValues(
      throwError(() => new HttpErrorResponse({ status: 500, statusText: 'Server Error' })),
      of(report),
    );
    facade.getTasks.and.returnValue(of([]));

    const fixture = TestBed.createComponent(EmployeeReportPageComponent);
    fixture.detectChanges();

    const firstView = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(firstView).toContain('Employee report could not be loaded');

    const retryButton = (fixture.nativeElement as HTMLElement).querySelector('button');
    retryButton?.click();
    fixture.detectChanges();

    const retriedView = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(facade.getRequiredData).toHaveBeenCalledTimes(2);
    expect(retriedView).toContain('Ali Raza');
  });

  it('ignores a previous employee response after the route ID changes', () => {
    const staleResponse = new Subject<EmployeeReportCoreData>();
    const nextEmployee = { ...employee, id: 102, name: 'Sara Ahmed' };
    facade.getRequiredData.and.returnValues(
      staleResponse.asObservable(),
      of({ ...report, employee: nextEmployee }),
    );
    facade.getTasks.and.returnValues(of([]), of([]));

    const fixture = TestBed.createComponent(EmployeeReportPageComponent);
    fixture.detectChanges();
    routeParams.next(convertToParamMap({ id: '102' }));
    fixture.detectChanges();
    staleResponse.next(report);
    fixture.detectChanges();

    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(facade.getRequiredData).toHaveBeenCalledWith(102);
    expect(text).toContain('Sara Ahmed');
    expect(text).not.toContain('Ali Raza');
  });
});
