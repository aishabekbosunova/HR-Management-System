import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';
import type { DepartmentTaskRequest, DepartmentTaskResponse } from '../types/task';

export const useDepartmentTasks = (departmentId: number) => {
  return useQuery({
    queryKey: ['tasks', 'department', departmentId],
    queryFn: async () => {
      const { data } = await api.get<DepartmentTaskResponse[]>(`/tasks/department/${departmentId}`);
      return data;
    },
    enabled: !!departmentId,
  });
};

export const useCreateTask = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (request: DepartmentTaskRequest) => {
      const { data } = await api.post<DepartmentTaskResponse>('/tasks', request);
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['tasks', 'department', variables.departmentId] });
    },
  });
};

export const useCompleteTask = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const { data } = await api.put<DepartmentTaskResponse>(`/tasks/${id}/complete`);
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['tasks', 'department', data.departmentId] });
    },
  });
};
