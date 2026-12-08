import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';
import type { ShiftRequest, ShiftResponse } from '../types/shift';

export const useEmployeeShifts = (employeeId: number, startDate: string, endDate: string) => {
  return useQuery({
    queryKey: ['shifts', employeeId, startDate, endDate],
    queryFn: async () => {
      const { data } = await api.get<ShiftResponse[]>('/shifts', {
        params: { employeeId, startDate, endDate },
      });
      return data;
    },
    enabled: !!employeeId && !!startDate && !!endDate,
  });
};

export const useCreateShift = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (request: ShiftRequest) => {
      const { data } = await api.post<ShiftResponse>('/shifts', request);
      return data;
    },
    onSuccess: (_, variables) => {
      // Invalidate shifts for this employee
      queryClient.invalidateQueries({ queryKey: ['shifts', variables.employeeId] });
    },
  });
};
