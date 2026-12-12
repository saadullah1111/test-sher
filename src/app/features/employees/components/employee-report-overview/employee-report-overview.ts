import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { TagModule } from 'primeng/tag';

import { MonthOverMonthChange } from '../../../../core/domain/performance-calculations';
import { Attendance } from '../../../../core/models/attendance.model';
import { Employee } from '../../../../core/models/employee.model';
import { Performance } from '../../../../core/models/performance.model';
import { getEmployeeStatusSeverity } from '../../domain/employee-status';

@Component({
  selector: 'app-employee-report-overview',
  imports: [DecimalPipe, TagModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './employee-report-overview.html',
})
export class EmployeeReportOverviewComponent {
  @Input({ required: true }) employee!: Employee;
  @Input() latestPerformance: Performance | undefined;
  @Input() latestAttendance: Attendance | undefined;
  @Input() scoreChange: MonthOverMonthChange | undefined;

  protected readonly getStatusSeverity = getEmployeeStatusSeverity;
}
