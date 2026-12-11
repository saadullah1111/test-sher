import { getLatestAttendance } from './attendance-calculations';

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
