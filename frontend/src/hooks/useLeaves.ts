import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';
import type { LeaveRequestCreate, LeaveRequestResponse } from '../types/leave';

export const useMyLeaves = () => {
  return useQuery({
    queryKey: ['leaves', 'me'],
    queryFn: async () => {
      const { data } = await api.get<LeaveRequestResponse[]>('/leaves/me');
      return data;
    },
  });
};

export const usePendingLeaves = () => {
  return useQuery({
    queryKey: ['leaves', 'pending'],
    queryFn: async () => {
      const { data } = await api.get<LeaveRequestResponse[]>('/leaves/pending');
      return data;
    },
  });
};

export const useCreateLeave = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (request: LeaveRequestCreate) => {
      const { data } = await api.post<LeaveRequestResponse>('/leaves', request);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leaves', 'me'] });
    },
  });
};

export const useApproveLeave = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const { data } = await api.put<LeaveRequestResponse>(`/leaves/${id}/approve`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leaves', 'pending'] });
      // We could also invalidate 'me' if the current user approved their own (rare but possible in test setups)
    },
  });
};

export const useRejectLeave = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const { data } = await api.put<LeaveRequestResponse>(`/leaves/${id}/reject`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leaves', 'pending'] });
    },
  });
};
