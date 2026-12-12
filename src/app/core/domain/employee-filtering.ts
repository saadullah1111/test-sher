import { Employee, EmployeeStatus } from '../models/employee.model';
import { Performance } from '../models/performance.model';

import { getLatestValidScore } from './performance-calculations';

export type EmployeeScoreRange = 'below-60' | '60-79' | '80-plus';

export interface EmployeeListFilters {
  query: string;
  departmentId: number | null;
  status: EmployeeStatus | null;
  scoreRange: EmployeeScoreRange | null;
}

export interface EmployeeSort {
  by: 'name' | 'score';
  direction: 'asc' | 'desc';
}

export function filterEmployees(
  employees: readonly Employee[] | null | undefined,
  records: readonly Performance[] | null | undefined,
  filters: EmployeeListFilters,
): Employee[] {
  const query = filters.query.trim().toLowerCase();

  return (employees ?? []).filter((employee) => {
    const matchesSearch =
      !query ||
      employee.name.toLowerCase().includes(query) ||
      employee.employeeCode.toLowerCase().includes(query) ||
      String(employee.id).includes(query);
    const matchesDepartment =
      filters.departmentId === null || employee.departmentId === filters.departmentId;
    const matchesStatus = filters.status === null || employee.status === filters.status;

    if (!matchesSearch || !matchesDepartment || !matchesStatus) {
      return false;
    }

    if (filters.scoreRange === null) {
      return true;
    }

    const score = getLatestValidScore(employee.id, records);

    if (score === undefined) {
      return false;
    }

    if (filters.scoreRange === 'below-60') {
      return score < 60;
    }

    if (filters.scoreRange === '60-79') {
      return score >= 60 && score < 80;
    }

    return score >= 80;
  });
}
