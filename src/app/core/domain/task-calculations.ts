import { Task } from '../models/task.model';

export interface TaskTotals {
  completed: number;
  pending: number;
  inProgress: number;
}

export function getTaskTotals(tasks: readonly Task[] | null | undefined): TaskTotals {
  const totals: TaskTotals = {
    completed: 0,
    pending: 0,
    inProgress: 0,
  };

  for (const task of tasks ?? []) {
    if (!task) {
      continue;
    }

    if (task.status === 'Completed') {
      totals.completed++;
    } else if (task.status === 'Pending') {
      totals.pending++;
    } else if (task.status === 'In Progress') {
      totals.inProgress++;
    }
  }

  return totals;
}
