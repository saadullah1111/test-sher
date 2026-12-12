import { inject, Injectable } from '@angular/core';
import { forkJoin, map, Observable } from 'rxjs';

import { DepartmentApiService } from '../../../core/data-access/department-api.service';
import { EmployeeApiService } from '../../../core/data-access/employee-api.service';
import { PerformanceApiService } from '../../../core/data-access/performance-api.service';
import { buildDashboardSummary, DashboardSummary } from '../domain/dashboard-summary';

@Injectable({ providedIn: 'root' })
export class DashboardFacade {
  private readonly employeeApi = inject(EmployeeApiService);
  private readonly performanceApi = inject(PerformanceApiService);
  private readonly departmentApi = inject(DepartmentApiService);

  getDashboard(): Observable<DashboardSummary> {
    return forkJoin({
      employees: this.employeeApi.getEmployees(),
      performances: this.performanceApi.getAllPerformance(),
      departments: this.departmentApi.getDepartments(),
    }).pipe(
      map(({ employees, performances, departments }) =>
        buildDashboardSummary(employees, performances, departments),
      ),
    );
  }
}
