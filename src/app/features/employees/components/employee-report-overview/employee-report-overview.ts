import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input, OnChanges } from '@angular/core';
import { TagModule } from 'primeng/tag';

import { MonthOverMonthChange } from '../../../../core/domain/performance-calculations';
import { Attendance } from '../../../../core/models/attendance.model';
import { Department } from '../../../../core/models/department.model';
import { Employee } from '../../../../core/models/employee.model';
import { Performance } from '../../../../core/models/performance.model';
import { getEmployeeStatusSeverity } from '../../domain/employee-status';

@Component({
  selector: 'app-employee-report-overview',
  imports: [DecimalPipe, TagModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './employee-report-overview.html',
})
export class EmployeeReportOverviewComponent implements OnChanges {
  @Input({ required: true }) employee!: Employee;
  @Input() departments: Department[] = [];
  @Input() latestPerformance: Performance | undefined;
  @Input() latestAttendance: Attendance | undefined;
  @Input() scoreChange: MonthOverMonthChange | undefined;

  protected readonly getStatusSeverity = getEmployeeStatusSeverity;
  protected departmentName = '';

  ngOnChanges(): void {
    const department = this.departments.find((item) => item.id === this.employee.departmentId);

    this.departmentName = department?.name ?? `ID ${this.employee.departmentId}`;
  }
}
