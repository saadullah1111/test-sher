import { Employee } from '../models/employee.model';
import { Performance } from '../models/performance.model';

import { getLatestValidScore } from './performance-calculations';

export function getEmployeeCountsByDepartment(
  employees: readonly Employee[] | null | undefined,
): Record<number, number> {
  const counts: Record<number, number> = {};

  for (const employee of employees ?? []) {
    if (!employee || !Number.isInteger(employee.departmentId)) {
      continue;
    }

    counts[employee.departmentId] = (counts[employee.departmentId] ?? 0) + 1;
  }

  return counts;
}

export function sortEmployees(
  employees: readonly Employee[] | null | undefined,
  records: readonly Performance[] | null | undefined,
  sortBy: 'name' | 'score',
  direction: 'asc' | 'desc',
): Employee[] {
  const sortedEmployees = [...(employees ?? [])];

  if (sortBy === 'name') {
    return sortedEmployees.sort((first, second) =>
      direction === 'asc'
        ? first.name.localeCompare(second.name)
        : second.name.localeCompare(first.name),
    );
  }

  return sortedEmployees.sort((first, second) => {
    const firstScore = getLatestValidScore(first.id, records);
    const secondScore = getLatestValidScore(second.id, records);

    if (firstScore === undefined) {
      return secondScore === undefined ? first.name.localeCompare(second.name) : 1;
    }

    if (secondScore === undefined) {
      return -1;
    }

    if (firstScore === secondScore) {
      return first.name.localeCompare(second.name);
    }

    return direction === 'asc' ? firstScore - secondScore : secondScore - firstScore;
  });
}
