import { Employee } from '../../../core/models/employee.model';

export interface EmployeeListRow {
  employee: Employee;
  departmentName: string;
  latestScore: number | undefined;
}
