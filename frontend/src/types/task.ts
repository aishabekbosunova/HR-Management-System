export interface DepartmentTaskRequest {
  title: string;
  description?: string;
  departmentId: number;
  assignedToId?: number;
  dueDate?: string; // YYYY-MM-DD
}

export interface DepartmentTaskResponse {
  id: number;
  title: string;
  description?: string;
  departmentId: number;
  departmentName?: string;
  assignedToId?: number;
  assignedToName?: string;
  isCompleted: boolean;
  dueDate?: string;
}
