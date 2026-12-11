export interface Attendance {
  id: number;
  employeeId: number;
  month: string;
  workingDays: number;
  presentDays: number;
  lateDays: number;
  attendancePercentage: number;
}
