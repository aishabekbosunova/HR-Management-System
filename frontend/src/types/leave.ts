export type LeaveStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type LeaveType = 'VACATION' | 'SICK' | 'UNPAID';

export interface LeaveRequestCreate {
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  type: LeaveType;
  comments?: string;
}

export interface LeaveRequestResponse {
  id: number;
  employeeId: number;
  employeeName: string;
  startDate: string;
  endDate: string;
  type: LeaveType;
  status: LeaveStatus;
  comments?: string;
  reviewedById?: number;
  reviewedByName?: string;
}
