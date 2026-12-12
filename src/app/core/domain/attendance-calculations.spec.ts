import { Attendance } from '../models/attendance.model';
import { Employee } from '../models/employee.model';
import { getEmployeesBelowAttendance, getLatestAttendance } from './attendance-calculations';

describe('getLatestAttendance', () => {
  it('returns the latest valid month without mutating the input', () => {
    const records = [
      {
        id: 1,
        employeeId: 101,
        month: '2026-07',
        workingDays: 22,
        presentDays: 20,
        lateDays: 1,
        attendancePercentage: 90.91,
      },
      {
        id: 2,
        employeeId: 101,
        month: '2026-09',
        workingDays: 22,
        presentDays: 21,
        lateDays: 1,
        attendancePercentage: 95.45,
      },
      {
        id: 3,
        employeeId: 101,
        month: '2026-08',
        workingDays: 22,
        presentDays: 19,
        lateDays: 2,
        attendancePercentage: 86.36,
      },
    ];
    const originalOrder = [...records];

    expect(getLatestAttendance(records)).toEqual(records[1]);
    expect(records).toEqual(originalOrder);
  });

  it('returns undefined when there are no attendance records', () => {
    expect(getLatestAttendance([])).toBeUndefined();
  });
});

describe('getEmployeesBelowAttendance', () => {
  const createEmployee = (id: number): Employee => ({
    id,
    employeeCode: `EMP-${id}`,
    name: `Employee ${id}`,
    email: `employee${id}@example.com`,
    departmentId: 1,
    designation: 'Developer',
    joiningDate: '2024-01-01',
    status: 'Active',
    manager: 'Manager',
  });
  const createAttendance = (
    id: number,
    employeeId: number,
    month: string,
    attendancePercentage: number,
  ): Attendance => ({
    id,
    employeeId,
    month,
    workingDays: 20,
    presentDays: 20,
    lateDays: 0,
    attendancePercentage,
  });

  it('returns employees whose latest attendance is below 75% and ignores missing or invalid data', () => {
    const employees = [101, 102, 103, 104, 105].map(createEmployee);
    const records = [
      createAttendance(1, 101, '2026-08', 95),
      createAttendance(2, 101, '2026-09', 70),
      createAttendance(3, 102, '2026-09', 75),
      createAttendance(4, 103, '2026-09', Number.NaN),
      createAttendance(5, 104, '2026-09', 120),
    ];

    expect(getEmployeesBelowAttendance(employees, records).map((employee) => employee.id)).toEqual([
      101,
    ]);
    expect(getEmployeesBelowAttendance(null, records)).toEqual([]);
  });
});
