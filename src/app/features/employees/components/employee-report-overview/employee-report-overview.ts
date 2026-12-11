import { DecimalPipe } from '@angular/common';
import { Component, Input } from '@angular/core';

import { Attendance } from '../../../../core/models/attendance.model';
import { Employee } from '../../../../core/models/employee.model';
import { Performance } from '../../../../core/models/performance.model';
import { MonthOverMonthChange } from '../../../../core/domain/performance-calculations';

@Component({
  selector: 'app-employee-report-overview',
  imports: [DecimalPipe],
  templateUrl: './employee-report-overview.html',
})
export class EmployeeReportOverviewComponent {
  @Input({ required: true }) employee!: Employee;
  @Input() latestPerformance: Performance | undefined;
  @Input() latestAttendance: Attendance | undefined;
  @Input() scoreChange: MonthOverMonthChange | undefined;
}
