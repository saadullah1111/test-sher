import { Employee } from '../models/employee.model';
import { Performance } from '../models/performance.model';
import {
  getAverageLatestScore,
  getLatestPerformance,
  getMonthOverMonthChange,
  getTopPerformers,
} from './performance-calculations';

function createEmployee(id: number, status: Employee['status']): Employee {
  return {
    id,
    employeeCode: `EMP-${id}`,
    name: `Employee ${id}`,
    email: `employee${id}@example.com`,
    departmentId: 1,
    designation: 'Developer',
    joiningDate: '2024-01-01',
    status,
    manager: 'Manager',
  };
}

function createPerformance(
  id: number,
  employeeId: number,
  month: string,
  score: number,
): Performance {
  return {
    id,
    employeeId,
    month,
    score,
    tasksCompleted: 0,
    tasksPending: 0,
    lateSubmissions: 0,
  };
}

describe('getLatestPerformance', () => {
  it('finds the latest valid month even when records are unsorted', () => {
    const records = [
      createPerformance(1, 101, '2026-08', 91),
      createPerformance(2, 101, 'invalid', 99),
      createPerformance(3, 101, '2026-09', 86),
    ];

    expect(getLatestPerformance(records)?.id).toBe(3);
    expect(getLatestPerformance([])).toBeUndefined();
    expect(getLatestPerformance(null)).toBeUndefined();
  });
});

describe('getAverageLatestScore', () => {
  it('averages valid latest scores for active employees only', () => {
    const employees = [
      createEmployee(101, 'Active'),
      createEmployee(102, 'Active'),
      createEmployee(103, 'On Leave'),
      createEmployee(104, 'Active'),
      createEmployee(105, 'Active'),
    ];
    const records = [
      createPerformance(1, 101, '2026-08', 70),
      createPerformance(2, 101, '2026-09', 0),
      createPerformance(3, 102, '2026-09', 80),
      createPerformance(4, 103, '2026-09', 100),
      createPerformance(5, 104, '2026-09', Number.NaN),
    ];

    expect(getAverageLatestScore(employees, records)).toBe(40);
    expect(getAverageLatestScore([], [])).toBeUndefined();
  });
});

describe('getTopPerformers', () => {
  it('returns all active employees tied for the latest highest score', () => {
    const employees = [
      createEmployee(101, 'Active'),
      createEmployee(102, 'Active'),
      createEmployee(103, 'Inactive'),
    ];
    const records = [
      createPerformance(1, 101, '2026-08', 90),
      createPerformance(2, 101, '2026-09', 95),
      createPerformance(3, 102, '2026-09', 95),
      createPerformance(4, 103, '2026-09', 100),
    ];

    expect(getTopPerformers(employees, records).map((employee) => employee.id)).toEqual([
      101, 102,
    ]);
  });
});

describe('getMonthOverMonthChange', () => {
  it('calculates change and handles a previous score of zero', () => {
    const records = [
      createPerformance(2, 101, '2026-09', 70),
      createPerformance(1, 101, '2026-08', 50),
    ];

    expect(getMonthOverMonthChange(records)).toEqual({
      scoreDifference: 20,
      percentageChange: 40,
    });

    expect(
      getMonthOverMonthChange([
        createPerformance(3, 101, '2026-09', 70),
        createPerformance(4, 101, '2026-08', 0),
      ]),
    ).toEqual({
      scoreDifference: 70,
      percentageChange: undefined,
    });
  });
});
