import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import api from '../api/axios';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Briefcase, ArrowLeft, Calendar, FileText, User, Mail, Phone, Paperclip } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { 
  useVacancy, 
  useCandidatesByVacancy, 
  useApplyCandidate, 
  useUpdateCandidateStatus 
} from '../hooks/useRecruiting';
import type { CandidateStatus } from '../types/recruiting';

const candidateSchema = z.object({
  firstName: z.string().min(2, 'Имя слишком короткое'),
  lastName: z.string().min(2, 'Фамилия слишком короткая'),
  email: z.string().email('Неверный формат email'),
  phone: z.string().optional(),
});

type CandidateInputs = z.infer<typeof candidateSchema>;

const VacancyDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const vacancyId = Number(id);
  
  const { user } = useAuthStore();
  const isAdminOrHr = user?.role === 'ADMIN' || user?.role === 'HR';

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const { data: vacancy, isLoading: isLoadingVacancy } = useVacancy(vacancyId);
  const { data: candidates, isLoading: isLoadingCandidates } = useCandidatesByVacancy(vacancyId);
  
  const applyMutation = useApplyCandidate();
  const updateCandidateStatusMutation = useUpdateCandidateStatus();

  const { register, handleSubmit, reset, formState: { errors } } = useForm<CandidateInputs>({
    resolver: zodResolver(candidateSchema)
  });

  const openResume = async (candidateId: number) => {
    try {
      const { data } = await api.get<Blob>(`/candidates/${candidateId}/resume`, { responseType: 'blob' });
      const url = URL.createObjectURL(data);
      if (data.type === 'application/pdf') {
        window.open(url, '_blank', 'noopener');
      } else {
        // Word documents cannot be shown in the browser: download them
        const link = document.createElement('a');
        link.href = url;
        link.download = `resume-${candidateId}`;
        link.click();
      }
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch {
      alert('Не удалось открыть резюме');
    }
  };

  const applyErrorMessage = (() => {
    const err = applyMutation.error;
    if (!err) return null;
    if (axios.isAxiosError(err) && typeof err.response?.data === 'string' && err.response.data) {
      return err.response.data;
    }
    return 'Не удалось отправить отклик';
  })();

  const onSubmit = (data: CandidateInputs) => {
    const formData = new FormData();
    formData.append('firstName', data.firstName);
    formData.append('lastName', data.lastName);
    formData.append('email', data.email);
    if (data.phone) formData.append('phone', data.phone);
    formData.append('vacancyId', String(vacancyId));
    if (selectedFile) {
      formData.append('resume', selectedFile);
    }

    applyMutation.mutate(formData, {
      onSuccess: () => {
        setIsModalOpen(false);
        reset();
        setSelectedFile(null);
      }
    });
  };

  const getCandidateBadge = (status: string) => {
    switch (status) {
      case 'OFFER': return <span style={badgeStyle('var(--status-success)')}>Оффер</span>;
      case 'REJECTED': return <span style={badgeStyle('var(--status-error)')}>Отказ</span>;
      case 'INTERVIEW': return <span style={badgeStyle('var(--status-warning)')}>Интервью</span>;
      case 'SCREENING': return <span style={badgeStyle('var(--color-primary)')}>Скрининг</span>;
      default: return <span style={badgeStyle('var(--text-muted)')}>Новый</span>;
    }
  };

  const badgeStyle = (color: string) => ({
    padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 600,
    backgroundColor: `${color}20`, color: color, display: 'inline-block'
  });

  if (isLoadingVacancy) return <div style={{ padding: '3rem', textAlign: 'center' }}>Загрузка вакансии...</div>;
  if (!vacancy) return <div style={{ padding: '3rem', textAlign: 'center' }}>Вакансия не найдена</div>;

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <Link to="/recruiting" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', textDecoration: 'none', marginBottom: '1rem' }}>
          <ArrowLeft size={16} /> Назад к списку
        </Link>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1 style={{ color: 'var(--text-main)', fontSize: '2rem', marginBottom: '0.5rem' }}>{vacancy.title}</h1>
            <div style={{ display: 'flex', gap: '1.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Briefcase size={16} /> {vacancy.departmentName || 'Без отдела'}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Calendar size={16} /> Открыта {new Date(vacancy.createdAt).toLocaleDateString()}
              </div>
            </div>
          </div>
          
          <button 
            onClick={() => setIsModalOpen(true)}
            style={{
              padding: '0.75rem 1.5rem', backgroundColor: 'var(--color-primary)',
              color: 'white', border: 'none', borderRadius: 'var(--border-radius-md)',
              fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem'
            }}
          >
            <User size={18} />
            Откликнуться
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
        {/* Left Column - Description */}
        <div className="glass-panel" style={{ padding: '2rem', borderRadius: 'var(--border-radius-lg)' }}>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FileText size={20} color="var(--color-primary)" />
            Описание вакансии
          </h2>
          <div style={{ color: 'var(--text-main)', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
            {vacancy.description}
          </div>
        </div>

        {/* Right Column - Candidates (Only for HR/Admin) */}
        {isAdminOrHr && (
          <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--border-radius-lg)', alignSelf: 'start' }}>
            <h2 style={{ fontSize: '1.125rem', marginBottom: '1.5rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <User size={20} color="var(--status-warning)" />
              Кандидаты ({candidates?.length || 0})
            </h2>

            {isLoadingCandidates ? (
              <p>Загрузка...</p>
            ) : candidates && candidates.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {candidates.map(candidate => (
                  <div key={candidate.id} style={{ padding: '1rem', border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius-md)', backgroundColor: 'var(--bg-main)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                      <strong style={{ color: 'var(--text-main)' }}>{candidate.firstName} {candidate.lastName}</strong>
                      {getCandidateBadge(candidate.status)}
                    </div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <Mail size={12} /> {candidate.email}
                    </div>
                    {candidate.phone && (
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <Phone size={12} /> {candidate.phone}
                      </div>
                    )}
                    
                    <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem', marginTop: '0.75rem', display: 'flex', justifyContent: 'space-between' }}>
                      <select 
                        value={candidate.status}
                        onChange={(e) => updateCandidateStatusMutation.mutate({ id: candidate.id, status: e.target.value as CandidateStatus })}
                        style={{ padding: '0.25rem', fontSize: '0.75rem', borderRadius: '4px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-surface)', color: 'var(--text-main)', cursor: 'pointer' }}
                        disabled={updateCandidateStatusMutation.isPending}
                      >
                        <option value="APPLIED">APPLIED</option>
                        <option value="SCREENING">SCREENING</option>
                        <option value="INTERVIEW">INTERVIEW</option>
                        <option value="OFFER">OFFER</option>
                        <option value="REJECTED">REJECTED</option>
                      </select>
                      
                      {candidate.resumeUrl && (
                        <button type="button" onClick={() => openResume(candidate.id)} style={{ fontSize: '0.75rem', color: 'var(--color-primary)', background: 'none', border: 'none', padding: 0, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <Paperclip size={12} /> Резюме
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>На эту вакансию пока нет откликов.</p>
            )}
          </div>
        )}
      </div>

      {/* Modal for applying */}
      {isModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="glass-panel" style={{ padding: '2rem', borderRadius: 'var(--border-radius-lg)', width: '100%', maxWidth: '500px', backgroundColor: 'var(--bg-surface)' }}>
            <h2 style={{ marginBottom: '1.5rem', fontSize: '1.25rem' }}>Откликнуться на вакансию</h2>
            
            <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'grid', gap: '1rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Имя *</label>
                  <input type="text" {...register('firstName')} style={inputStyle(errors.firstName)} />
                  {errors.firstName && <span style={errorStyle}>{errors.firstName.message}</span>}
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Фамилия *</label>
                  <input type="text" {...register('lastName')} style={inputStyle(errors.lastName)} />
                  {errors.lastName && <span style={errorStyle}>{errors.lastName.message}</span>}
                </div>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Email *</label>
                <input type="email" {...register('email')} style={inputStyle(errors.email)} />
                {errors.email && <span style={errorStyle}>{errors.email.message}</span>}
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Телефон</label>
                <input type="tel" {...register('phone')} style={inputStyle(errors.phone)} />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Резюме (PDF, DOC или DOCX, до 5 МБ)</label>
                <input 
                  type="file" 
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => setSelectedFile(e.target.files ? e.target.files[0] : null)}
                  style={{ width: '100%', fontSize: '0.875rem', color: 'var(--text-muted)' }}
                />
              </div>

              {applyErrorMessage && <span style={errorStyle}>{applyErrorMessage}</span>}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} style={{ padding: '0.5rem 1rem', background: 'none', border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius-sm)', cursor: 'pointer' }}>
                  Отмена
                </button>
                <button type="submit" disabled={applyMutation.isPending} style={{ padding: '0.5rem 1rem', backgroundColor: 'var(--color-primary)', color: 'white', border: 'none', borderRadius: 'var(--border-radius-sm)', cursor: 'pointer' }}>
                  Отправить отклик
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const inputStyle = (error?: unknown) => ({
  width: '100%', padding: '0.75rem', borderRadius: 'var(--border-radius-sm)',
  border: `1px solid ${error ? 'var(--status-error)' : 'var(--border-color)'}`,
  backgroundColor: 'var(--bg-main)', color: 'var(--text-main)', outline: 'none', fontFamily: 'inherit'
});

const errorStyle = { color: 'var(--status-error)', fontSize: '0.75rem', marginTop: '0.25rem', display: 'block' };

export default VacancyDetail;
