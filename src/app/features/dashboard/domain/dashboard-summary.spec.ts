import { Department } from '../../../core/models/department.model';
import { Employee } from '../../../core/models/employee.model';
import { Performance } from '../../../core/models/performance.model';
import { buildDashboardSummary } from './dashboard-summary';

function createEmployee(id: number, departmentId: number, status: Employee['status']): Employee {
  return {
    id,
    employeeCode: `EMP-${id}`,
    name: `Employee ${id}`,
    email: `employee${id}@example.com`,
    departmentId,
    designation: 'Developer',
    joiningDate: '2024-01-01',
    status,
    manager: 'Manager',
  };
}

function createPerformance(id: number, employeeId: number, score: number): Performance {
  return {
    id,
    employeeId,
    month: '2026-09',
    score,
    tasksCompleted: 0,
    tasksPending: 0,
    lateSubmissions: 0,
  };
}

const departments: Department[] = [
  { id: 1, name: 'IT', head: 'Head' },
  { id: 2, name: 'HR', head: 'Head' },
  { id: 3, name: 'Finance', head: 'Head' },
];

describe('buildDashboardSummary', () => {
  it('counts employees, uses only active staff for scores and lists tied top performers', () => {
    const employees = [
      createEmployee(101, 1, 'Active'),
      createEmployee(102, 1, 'Active'),
      createEmployee(103, 2, 'On Leave'),
      createEmployee(104, 2, 'Inactive'),
    ];
    const performances = [
      createPerformance(1, 101, 90),
      createPerformance(2, 102, 90),
      createPerformance(3, 103, 70),
      createPerformance(4, 104, 100),
    ];

    const summary = buildDashboardSummary(employees, performances, departments);

    expect(summary.totalEmployees).toBe(4);
    expect(summary.activeEmployees).toBe(2);
    expect(summary.averageScore).toBe(90);
    expect(summary.topPerformers.map((performer) => performer.employeeId)).toEqual([101, 102]);
    expect(summary.topPerformers[0].score).toBe(90);
  });

  it('counts employees per department, including departments with none', () => {
    const employees = [
      createEmployee(101, 1, 'Active'),
      createEmployee(102, 1, 'Active'),
      createEmployee(103, 2, 'Active'),
      createEmployee(104, 2, 'Active'),
    ];

    const summary = buildDashboardSummary(employees, [], departments);

    expect(summary.departments.map((department) => department.employeeCount)).toEqual([2, 2, 0]);
    expect(summary.departments[0].percentage).toBe(50);
    expect(summary.averageScore).toBeUndefined();
    expect(summary.topPerformers).toEqual([]);
  });

  it('returns zero percentages when there are no employees', () => {
    const summary = buildDashboardSummary([], [], departments);

    expect(summary.totalEmployees).toBe(0);
    expect(summary.departments.every((department) => department.percentage === 0)).toBeTrue();
  });
});
