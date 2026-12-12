import { inject, Injectable } from '@angular/core';
import { forkJoin, map, Observable } from 'rxjs';

import { AttendanceApiService } from '../../../core/data-access/attendance-api.service';
import { EmployeeApiService } from '../../../core/data-access/employee-api.service';
import { PerformanceApiService } from '../../../core/data-access/performance-api.service';
import { Employee } from '../../../core/models/employee.model';
import { EmployeeComparisonData } from '../models/comparison.model';

export interface EmployeeComparisonResult {
  first: EmployeeComparisonData;
  second: EmployeeComparisonData;
}

@Injectable({ providedIn: 'root' })
export class ComparisonFacade {
  private readonly attendanceApi = inject(AttendanceApiService);
  private readonly employeeApi = inject(EmployeeApiService);
  private readonly performanceApi = inject(PerformanceApiService);

  getEmployees(): Observable<Employee[]> {
    return this.employeeApi.getEmployees();
  }

  getComparisonData(
    firstEmployee: Employee,
    secondEmployee: Employee,
  ): Observable<EmployeeComparisonResult> {
    return forkJoin({
      firstPerformance: this.performanceApi.getForEmployee(firstEmployee.id),
      firstAttendance: this.attendanceApi.getForEmployee(firstEmployee.id),
      secondPerformance: this.performanceApi.getForEmployee(secondEmployee.id),
      secondAttendance: this.attendanceApi.getForEmployee(secondEmployee.id),
    }).pipe(
      map(({ firstPerformance, firstAttendance, secondPerformance, secondAttendance }) => ({
        first: {
          employee: firstEmployee,
          performances: firstPerformance,
          attendance: firstAttendance,
        },
        second: {
          employee: secondEmployee,
          performances: secondPerformance,
          attendance: secondAttendance,
        },
      })),
    );
  }
}
