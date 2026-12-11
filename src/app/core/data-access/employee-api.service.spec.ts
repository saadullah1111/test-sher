import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { API_BASE_URL } from '../config/api.config';
import { Employee } from '../models/employee.model';
import { EmployeeApiService } from './employee-api.service';

describe('EmployeeApiService', () => {
  let service: EmployeeApiService;
  let httpTesting: HttpTestingController;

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

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        EmployeeApiService,
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_BASE_URL, useValue: 'http://mock-api' },
      ],
    });

    service = TestBed.inject(EmployeeApiService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('gets the employee list', () => {
    let result: Employee[] | undefined;

    service.getEmployees().subscribe((employees) => (result = employees));

    const request = httpTesting.expectOne('http://mock-api/employees');
    expect(request.request.method).toBe('GET');
    request.flush([employee]);
    expect(result).toEqual([employee]);
  });

  it('gets an employee by ID', () => {
    let result: Employee | undefined;

    service.getEmployeeById(101).subscribe((value) => (result = value));

    const request = httpTesting.expectOne('http://mock-api/employees/101');
    expect(request.request.method).toBe('GET');
    request.flush(employee);
    expect(result).toEqual(employee);
  });
});
