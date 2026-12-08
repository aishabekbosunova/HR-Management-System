import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';
import type { 
  VacancyResponse, VacancyRequest, VacancyStatus,
  CandidateResponse, CandidateStatus,
  InterviewResponse, InterviewRequest,
  OfferResponse, OfferRequest 
} from '../types/recruiting';

// --- VACANCIES ---
export const useVacancies = () => {
  return useQuery({
    queryKey: ['vacancies'],
    queryFn: async () => {
      const { data } = await api.get<VacancyResponse[]>('/vacancies');
      return data;
    },
  });
};

export const useVacancy = (id: number) => {
  return useQuery({
    queryKey: ['vacancy', id],
    queryFn: async () => {
      const { data } = await api.get<VacancyResponse>(`/vacancies/${id}`);
      return data;
    },
    enabled: !!id,
  });
};

export const useCreateVacancy = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (request: VacancyRequest) => {
      const { data } = await api.post<VacancyResponse>('/vacancies', request);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vacancies'] });
    },
  });
};

export const useUpdateVacancyStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: number; status: VacancyStatus }) => {
      const { data } = await api.put<VacancyResponse>(`/vacancies/${id}/status`, null, {
        params: { status }
      });
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['vacancies'] });
      queryClient.invalidateQueries({ queryKey: ['vacancy', variables.id] });
    },
  });
};

// --- CANDIDATES ---
export const useCandidatesByVacancy = (vacancyId: number) => {
  return useQuery({
    queryKey: ['candidates', 'vacancy', vacancyId],
    queryFn: async () => {
      const { data } = await api.get<CandidateResponse[]>(`/candidates/vacancy/${vacancyId}`);
      return data;
    },
    enabled: !!vacancyId,
  });
};

export const useApplyCandidate = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (formData: FormData) => {
      const { data } = await api.post<CandidateResponse>('/candidates', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return data;
    },
    onSuccess: (_, formData) => {
      const vacancyId = formData.get('vacancyId');
      if (vacancyId) {
        queryClient.invalidateQueries({ queryKey: ['candidates', 'vacancy', Number(vacancyId)] });
      }
    },
  });
};

export const useUpdateCandidateStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: number; status: CandidateStatus }) => {
      const { data } = await api.put<CandidateResponse>(`/candidates/${id}/status`, null, {
        params: { status }
      });
      return data;
    },
    onSuccess: () => {
      // We would ideally invalidate specific vacancy candidates, but we don't have vacancyId in onSuccess args easily.
      // Easiest is to invalidate all candidates
      queryClient.invalidateQueries({ queryKey: ['candidates'] });
    },
  });
};

// --- INTERVIEWS ---
export const useScheduleInterview = () => {
  return useMutation({
    mutationFn: async (request: InterviewRequest) => {
      const { data } = await api.post<InterviewResponse>('/interviews', request);
      return data;
    },
  });
};

// --- OFFERS ---
export const useCreateOffer = () => {
  return useMutation({
    mutationFn: async (request: OfferRequest) => {
      const { data } = await api.post<OfferResponse>('/offers', request);
      return data;
    },
  });
};
