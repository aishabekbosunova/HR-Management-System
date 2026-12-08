export type WorkType = 'OFFICE' | 'REMOTE';

export interface ClockInRequest {
  workType: WorkType;
}

export interface AttendanceResponse {
  id: number;
  employeeId: number;
  employeeName: string;
  date: string; // YYYY-MM-DD
  clockIn: string; // ISO DateTime
  clockOut?: string; // ISO DateTime
  workType: WorkType;
}
