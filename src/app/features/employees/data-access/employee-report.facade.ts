import { inject, Injectable } from '@angular/core';
import { forkJoin, Observable } from 'rxjs';

import { AttendanceApiService } from '../../../core/data-access/attendance-api.service';
import { DepartmentApiService } from '../../../core/data-access/department-api.service';
import { EmployeeApiService } from '../../../core/data-access/employee-api.service';
import { PerformanceApiService } from '../../../core/data-access/performance-api.service';
import { TaskApiService } from '../../../core/data-access/task-api.service';
import { Attendance } from '../../../core/models/attendance.model';
import { Department } from '../../../core/models/department.model';
import { Employee } from '../../../core/models/employee.model';
import { Performance } from '../../../core/models/performance.model';
import { Task } from '../../../core/models/task.model';

export interface EmployeeReportCoreData {
  employee: Employee;
  performances: Performance[];
  attendance: Attendance[];
}

@Injectable({ providedIn: 'root' })
export class EmployeeReportFacade {
  private readonly attendanceApi = inject(AttendanceApiService);
  private readonly departmentApi = inject(DepartmentApiService);
  private readonly employeeApi = inject(EmployeeApiService);
  private readonly performanceApi = inject(PerformanceApiService);
  private readonly taskApi = inject(TaskApiService);

  getRequiredData(employeeId: number): Observable<EmployeeReportCoreData> {
    return forkJoin({
      employee: this.employeeApi.getEmployeeById(employeeId),
      performances: this.performanceApi.getForEmployee(employeeId),
      attendance: this.attendanceApi.getForEmployee(employeeId),
    });
  }

  getTasks(employeeId: number): Observable<Task[]> {
    return this.taskApi.getForEmployee(employeeId);
  }

  getDepartments(): Observable<Department[]> {
    return this.departmentApi.getDepartments();
  }
}
