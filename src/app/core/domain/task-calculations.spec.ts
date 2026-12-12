import { Task } from '../models/task.model';
import { getTaskTotals } from './task-calculations';

function createTask(id: number, status: Task['status']): Task {
  return {
    id,
    employeeId: 101,
    title: `Task ${id}`,
    status,
    priority: 'High',
    dueDate: '2026-09-30',
  };
}

describe('getTaskTotals', () => {
  it('counts tasks by status', () => {
    const tasks = [
      createTask(1, 'Completed'),
      createTask(2, 'Completed'),
      createTask(3, 'Pending'),
      createTask(4, 'In Progress'),
    ];

    expect(getTaskTotals(tasks)).toEqual({ completed: 2, pending: 1, inProgress: 1 });
  });

  it('returns zero totals for empty, null or unexpected input', () => {
    const unexpected = [
      null,
      { ...createTask(1, 'Completed'), status: 'Archived' },
    ] as unknown as Task[];

    expect(getTaskTotals([])).toEqual({ completed: 0, pending: 0, inProgress: 0 });
    expect(getTaskTotals(null)).toEqual({ completed: 0, pending: 0, inProgress: 0 });
    expect(getTaskTotals(unexpected)).toEqual({ completed: 0, pending: 0, inProgress: 0 });
  });
});
