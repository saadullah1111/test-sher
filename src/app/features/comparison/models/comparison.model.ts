import { Attendance } from '../../../core/models/attendance.model';
import { Employee } from '../../../core/models/employee.model';
import { Performance } from '../../../core/models/performance.model';

export interface EmployeeComparisonData {
  employee: Employee;
  performances: Performance[];
  attendance: Attendance[];
}
