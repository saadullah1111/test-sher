import { Employee } from '../models/employee.model';
import { Performance } from '../models/performance.model';

import { isValidMonth } from './date-utils';

export interface MonthOverMonthChange {
  scoreDifference: number;
  percentageChange: number | undefined;
}

export function isValidScore(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 100;
}

export function getLatestPerformance(
  records: readonly Performance[] | null | undefined,
): Performance | undefined {
  let latest: Performance | undefined;

  for (const record of records ?? []) {
    if (!record || !isValidMonth(record.month)) {
      continue;
    }

    if (!latest || record.month > latest.month) {
      latest = record;
    }
  }

  return latest;
}

/**
 * Score of the employee's latest month, or undefined when there is no record or the latest
 * score is invalid. It never falls back to an older month, so a bad latest value is not hidden.
 */
export function getLatestValidScore(
  employeeId: number,
  records: readonly Performance[] | null | undefined,
): number | undefined {
  const employeeRecords = records?.filter((record) => record?.employeeId === employeeId);
  const latest = getLatestPerformance(employeeRecords);

  return latest && isValidScore(latest.score) ? latest.score : undefined;
}

export function getAverageLatestScore(
  employees: readonly Employee[] | null | undefined,
  records: readonly Performance[] | null | undefined,
): number | undefined {
  let total = 0;
  let count = 0;

  for (const employee of employees ?? []) {
    if (!employee || employee.status !== 'Active') {
      continue;
    }

    const score = getLatestValidScore(employee.id, records);

    if (score === undefined) {
      continue;
    }

    total += score;
    count++;
  }

  return count > 0 ? total / count : undefined;
}

export function getTopPerformers(
  employees: readonly Employee[] | null | undefined,
  records: readonly Performance[] | null | undefined,
): Employee[] {
  let highestScore: number | undefined;
  let topPerformers: Employee[] = [];

  for (const employee of employees ?? []) {
    if (!employee || employee.status !== 'Active') {
      continue;
    }

    const score = getLatestValidScore(employee.id, records);

    if (score === undefined) {
      continue;
    }

    if (highestScore === undefined || score > highestScore) {
      highestScore = score;
      topPerformers = [employee];
    } else if (score === highestScore) {
      topPerformers.push(employee);
    }
  }

  return topPerformers;
}

export function getEmployeesBelowScore(
  employees: readonly Employee[] | null | undefined,
  records: readonly Performance[] | null | undefined,
): Employee[] {
  const lowScoreEmployees: Employee[] = [];

  for (const employee of employees ?? []) {
    if (!employee) {
      continue;
    }

    const score = getLatestValidScore(employee.id, records);

    if (score !== undefined && score < 60) {
      lowScoreEmployees.push(employee);
    }
  }

  return lowScoreEmployees;
}

export function getMonthOverMonthChange(
  records: readonly Performance[] | null | undefined,
): MonthOverMonthChange | undefined {
  const validRecords = (records ?? [])
    .filter((record) => record && isValidMonth(record.month) && isValidScore(record.score))
    .sort((first, second) => first.month.localeCompare(second.month));

  if (validRecords.length < 2) {
    return undefined;
  }

  const previous = validRecords[validRecords.length - 2];
  const latest = validRecords[validRecords.length - 1];

  if (!previous || !latest) {
    return undefined;
  }

  const scoreDifference = latest.score - previous.score;
  const percentageChange =
    previous.score === 0 ? undefined : (scoreDifference / previous.score) * 100;

  return { scoreDifference, percentageChange };
}
