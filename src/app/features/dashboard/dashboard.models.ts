export interface DashboardTopPerformer {
  employeeId: number;
  name: string;
  designation: string;
  score: number;
}

export interface DashboardDepartmentSummary {
  id: number;
  name: string;
  employeeCount: number;
  percentage: number;
}
