import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';
import type { ClockInRequest, AttendanceResponse } from '../types/attendance';

export const useAttendanceReport = (employeeId: number, startDate: string, endDate: string) => {
  return useQuery({
    queryKey: ['attendance', employeeId, startDate, endDate],
    queryFn: async () => {
      const { data } = await api.get<AttendanceResponse[]>('/attendance/report', {
        params: { employeeId, startDate, endDate },
      });
      return data;
    },
    enabled: !!employeeId && !!startDate && !!endDate,
  });
};

export const useClockIn = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (request: ClockInRequest) => {
      const { data } = await api.post<AttendanceResponse>('/attendance/clock-in', request);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance'] });
    },
  });
};

export const useClockOut = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data } = await api.post<AttendanceResponse>('/attendance/clock-out');
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance'] });
    },
  });
};
