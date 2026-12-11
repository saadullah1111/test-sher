import { Attendance } from '../models/attendance.model';
import { Employee } from '../models/employee.model';

import { isValidMonth } from './date-utils';

export function getEmployeesBelowAttendance(
  employees: readonly Employee[] | null | undefined,
  records: readonly Attendance[] | null | undefined,
): Employee[] {
  const lowAttendanceEmployees: Employee[] = [];

  for (const employee of employees ?? []) {
    if (!employee) {
      continue;
    }

    const employeeRecords = records?.filter((record) => record?.employeeId === employee.id);
    let latest: Attendance | undefined;

    for (const record of employeeRecords ?? []) {
      if (!record || !isValidMonth(record.month)) {
        continue;
      }

      if (!latest || record.month > latest.month) {
        latest = record;
      }
    }

    if (
      !latest ||
      !Number.isFinite(latest.attendancePercentage) ||
      latest.attendancePercentage < 0 ||
      latest.attendancePercentage > 100
    ) {
      continue;
    }

    if (latest.attendancePercentage < 75) {
      lowAttendanceEmployees.push(employee);
    }
  }

  return lowAttendanceEmployees;
}
