export interface EmployeeDocument {
  id: number;
  employeeId: number;
  fileName: string;
  size: number;
  mimeType: string;
  uploadedAt: string;
}

export type NewEmployeeDocument = Omit<EmployeeDocument, 'id'>;
