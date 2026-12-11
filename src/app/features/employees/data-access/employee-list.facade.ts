import { inject, Injectable } from '@angular/core';
import { forkJoin, Observable } from 'rxjs';

import { DepartmentApiService } from '../../../core/data-access/department-api.service';
import { EmployeeApiService } from '../../../core/data-access/employee-api.service';
import { PerformanceApiService } from '../../../core/data-access/performance-api.service';
import { Department } from '../../../core/models/department.model';
import { Employee } from '../../../core/models/employee.model';
import { Performance } from '../../../core/models/performance.model';

export interface EmployeeListData {
  employees: Employee[];
  departments: Department[];
  performances: Performance[];
}

@Injectable({ providedIn: 'root' })
export class EmployeeListFacade {
  private readonly employeeApi = inject(EmployeeApiService);
  private readonly departmentApi = inject(DepartmentApiService);
  private readonly performanceApi = inject(PerformanceApiService);

  getListData(): Observable<EmployeeListData> {
    return forkJoin({
      employees: this.employeeApi.getEmployees(),
      departments: this.departmentApi.getDepartments(),
      performances: this.performanceApi.getAllPerformance(),
    });
  }
}
