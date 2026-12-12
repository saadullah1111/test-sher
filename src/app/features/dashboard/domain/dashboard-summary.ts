import { getEmployeeCountsByDepartment } from '../../../core/domain/employee-calculations';
import {
  getAverageLatestScore,
  getLatestValidScore,
  getTopPerformers,
} from '../../../core/domain/performance-calculations';
import { Department } from '../../../core/models/department.model';
import { Employee } from '../../../core/models/employee.model';
import { Performance } from '../../../core/models/performance.model';
import { DashboardDepartmentSummary, DashboardTopPerformer } from '../models/dashboard.model';

export interface DashboardSummary {
  totalEmployees: number;
  activeEmployees: number;
  averageScore: number | undefined;
  topPerformers: DashboardTopPerformer[];
  departments: DashboardDepartmentSummary[];
}

export function buildDashboardSummary(
  employees: readonly Employee[],
  performances: readonly Performance[],
  departments: readonly Department[],
): DashboardSummary {
  const employeeCounts = getEmployeeCountsByDepartment(employees);

  return {
    totalEmployees: employees.length,
    activeEmployees: employees.filter((employee) => employee.status === 'Active').length,
    averageScore: getAverageLatestScore(employees, performances),
    topPerformers: getTopPerformers(employees, performances).flatMap((employee) => {
      const score = getLatestValidScore(employee.id, performances);

      return score === undefined
        ? []
        : [
            {
              employeeId: employee.id,
              name: employee.name,
              designation: employee.designation,
              score,
            },
          ];
    }),
    departments: departments.map((department) => {
      const employeeCount = employeeCounts[department.id] ?? 0;

      return {
        id: department.id,
        name: department.name,
        employeeCount,
        percentage: employees.length ? (employeeCount / employees.length) * 100 : 0,
      };
    }),
  };
}
