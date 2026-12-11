import { Employee } from '../models/employee.model';
import { Performance } from '../models/performance.model';
import { sortEmployees } from './employee-calculations';

import { EmployeeListFilters, filterEmployees } from './employee-filtering';

function createEmployee(
  id: number,
  departmentId: number,
  status: Employee['status'],
  name = `Employee ${id}`,
): Employee {
  return {
    id,
    employeeCode: `EMP-${id}`,
    name,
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

const noFilters: EmployeeListFilters = {
  query: '',
  departmentId: null,
  status: null,
  scoreRange: null,
};

describe('filterEmployees', () => {
  const employees = [
    createEmployee(101, 1, 'Active', 'Ali Raza'),
    createEmployee(102, 1, 'Active', 'Sara Ahmed'),
    createEmployee(103, 2, 'On Leave', 'Zain Abbas'),
    createEmployee(104, 2, 'Inactive', 'Noor Fatima'),
  ];

  const performances = [
    createPerformance(1, 101, 59),
    createPerformance(2, 102, 60),
    createPerformance(3, 103, 79),
    createPerformance(4, 104, 80),
  ];

  it('combines search, department, status, and score filters', () => {
    const result = filterEmployees(employees, performances, {
      query: 'emp-101',
      departmentId: 1,
      status: 'Active',
      scoreRange: 'below-60',
    });

    expect(result.map((employee) => employee.id)).toEqual([101]);
  });

  it('matches employee IDs and applies score range boundaries', () => {
    expect(
      filterEmployees(employees, performances, { ...noFilters, query: '103' }).map(
        (employee) => employee.id,
      ),
    ).toEqual([103]);

    expect(
      filterEmployees(employees, performances, { ...noFilters, scoreRange: '60-79' }).map(
        (employee) => employee.id,
      ),
    ).toEqual([102, 103]);

    expect(
      filterEmployees(employees, performances, { ...noFilters, scoreRange: '80-plus' }).map(
        (employee) => employee.id,
      ),
    ).toEqual([104]);
  });

  it('excludes employees without a valid score only when a score range is selected', () => {
    const employeeWithoutScore = createEmployee(105, 1, 'Active');
    const list = [...employees, employeeWithoutScore];

    expect(filterEmployees(list, performances, noFilters).length).toBe(5);
    expect(
      filterEmployees(list, performances, { ...noFilters, scoreRange: 'below-60' }).map(
        (employee) => employee.id,
      ),
    ).toEqual([101]);
  });

  it('sorts by latest score in both directions without mutating the employee list', () => {
    const originalIds = employees.map((employee) => employee.id);

    expect(sortEmployees(employees, performances, 'score', 'asc').map((employee) => employee.id))
      .toEqual([101, 102, 103, 104]);
    expect(sortEmployees(employees, performances, 'score', 'desc').map((employee) => employee.id))
      .toEqual([104, 103, 102, 101]);
    expect(employees.map((employee) => employee.id)).toEqual(originalIds);
  });
});
