export type EmployeeStatus = 'ACTIVE' | 'INACTIVE' | 'ON_LEAVE';

export interface EmployeeResponse {
  id: number;
  userId?: number;
  username?: string;
  email?: string;
  firstName: string;
  lastName: string;
  position: string;
  departmentId?: number;
  departmentName?: string;
  hireDate: string; // ISO format YYYY-MM-DD
  salary?: number;
  contractNumber?: string;
  contractStartDate?: string;
  contractEndDate?: string;
  phone?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  status: EmployeeStatus;
}

export interface EmployeeRequest {
  firstName: string;
  lastName: string;
  position: string;
  departmentId?: number | null;
  hireDate: string;
  salary?: number | null;
  contractNumber?: string | null;
  contractStartDate?: string | null;
  contractEndDate?: string | null;
  phone?: string | null;
  emergencyContactName?: string | null;
  emergencyContactPhone?: string | null;
  status?: EmployeeStatus;
  userId?: number | null;
}
