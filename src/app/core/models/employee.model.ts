export type EmployeeStatus = 'Active' | 'On Leave' | 'Inactive';

export interface Employee {
  id: number;
  employeeCode: string;
  name: string;
  email: string;
  departmentId: number;
  designation: string;
  joiningDate: string;
  status: EmployeeStatus;
  manager: string;
}
