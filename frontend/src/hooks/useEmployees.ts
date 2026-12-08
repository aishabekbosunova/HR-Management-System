import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';
import type { EmployeeResponse, EmployeeRequest } from '../types/employee';

export const useEmployees = (departmentId?: number) => {
  return useQuery({
    queryKey: ['employees', departmentId],
    queryFn: async () => {
      const url = departmentId ? `/employees?departmentId=${departmentId}` : '/employees';
      const { data } = await api.get<EmployeeResponse[]>(url);
      return data;
    },
  });
};

export const useEmployee = (id: number) => {
  return useQuery({
    queryKey: ['employee', id],
    queryFn: async () => {
      const { data } = await api.get<EmployeeResponse>(`/employees/${id}`);
      return data;
    },
    enabled: !!id,
  });
};

export const useMyProfile = () => {
  return useQuery({
    queryKey: ['employee', 'me'],
    queryFn: async () => {
      const { data } = await api.get<EmployeeResponse>('/employees/me');
      return data;
    },
  });
};

export const useCreateEmployee = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (employee: EmployeeRequest) => {
      const { data } = await api.post<EmployeeResponse>('/employees', employee);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
    },
  });
};

export const useUpdateEmployee = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: EmployeeRequest }) => {
      const response = await api.put<EmployeeResponse>(`/employees/${id}`, data);
      return response.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      queryClient.invalidateQueries({ queryKey: ['employee', variables.id] });
    },
  });
};

export const useDeleteEmployee = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/employees/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
    },
  });
};
