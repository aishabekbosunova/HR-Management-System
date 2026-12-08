export type VacancyStatus = 'DRAFT' | 'OPEN' | 'CLOSED';
export type CandidateStatus = 'APPLIED' | 'SCREENING' | 'INTERVIEW' | 'OFFER' | 'REJECTED';
export type OfferStatus = 'SENT' | 'ACCEPTED' | 'DECLINED';

export interface VacancyResponse {
  id: number;
  title: string;
  description: string;
  departmentId?: number;
  departmentName?: string;
  status: VacancyStatus;
  createdAt: string; // ISO DateTime
}

export interface VacancyRequest {
  title: string;
  description: string;
  departmentId?: number;
  status: VacancyStatus;
}

export interface CandidateResponse {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  resumeUrl?: string;
  status: CandidateStatus;
  vacancyId: number;
  vacancyTitle?: string;
}

export interface CandidateRequest {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  resumeUrl?: string;
  vacancyId: number;
  status: CandidateStatus;
}

// I'll add basic interview and offer types here as well based on common fields, 
// or expand them if needed later.
export interface InterviewRequest {
  candidateId: number;
  interviewDate: string; // ISO DateTime
  interviewerId: number;
  notes?: string;
}

export interface InterviewResponse {
  id: number;
  candidateId: number;
  candidateName: string;
  interviewDate: string;
  interviewerId: number;
  interviewerName: string;
  notes?: string;
}

export interface OfferRequest {
  candidateId: number;
  salary: number;
  startDate: string; // YYYY-MM-DD
  status: OfferStatus;
}

export interface OfferResponse {
  id: number;
  candidateId: number;
  candidateName: string;
  salary: number;
  startDate: string;
  status: OfferStatus;
}
