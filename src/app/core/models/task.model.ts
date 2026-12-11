export type TaskStatus = 'Completed' | 'In Progress' | 'Pending';
export type TaskPriority = 'High' | 'Medium';

export interface Task {
  id: number;
  employeeId: number;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
}
