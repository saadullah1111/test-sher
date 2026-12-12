import { EmployeeStatus } from '../../../core/models/employee.model';

export function getEmployeeStatusSeverity(
  status: EmployeeStatus,
): 'success' | 'warn' | 'secondary' {
  if (status === 'Active') {
    return 'success';
  }

  return status === 'On Leave' ? 'warn' : 'secondary';
}
