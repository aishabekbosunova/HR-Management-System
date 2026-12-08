import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Briefcase, Plus, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useVacancies, useCreateVacancy, useUpdateVacancyStatus } from '../hooks/useRecruiting';
import type { VacancyStatus } from '../types/recruiting';

const vacancySchema = z.object({
  title: z.string().min(3, 'Название должно быть не менее 3 символов'),
  description: z.string().min(10, 'Описание должно быть подробным'),
  departmentId: z.any().optional(),
  status: z.enum(['DRAFT', 'OPEN', 'CLOSED'] as const),
});

type VacancyInputs = z.infer<typeof vacancySchema>;

const VacancyList: React.FC = () => {
  const { user } = useAuthStore();
  const isAdminOrHr = user?.role === 'ADMIN' || user?.role === 'HR';
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data: vacancies, isLoading } = useVacancies();
  const createMutation = useCreateVacancy();
  const updateStatusMutation = useUpdateVacancyStatus();

  const { register, handleSubmit, reset, formState: { errors } } = useForm<VacancyInputs>({
    resolver: zodResolver(vacancySchema),
    defaultValues: { status: 'DRAFT' }
  });

  const onSubmit = (data: VacancyInputs) => {
    const payload = {
      ...data,
      departmentId: data.departmentId ? Number(data.departmentId) : undefined
    };
    createMutation.mutate(payload, {
      onSuccess: () => {
        setIsModalOpen(false);
        reset();
      }
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'OPEN':
        return <span style={{ padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 600, backgroundColor: 'var(--status-success-bg)', color: 'var(--status-success)' }}>Открыта</span>;
      case 'CLOSED':
        return <span style={{ padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 600, backgroundColor: 'var(--status-error-bg)', color: 'var(--status-error)' }}>Закрыта</span>;
      default:
        return <span style={{ padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 600, backgroundColor: 'var(--border-color)', color: 'var(--text-muted)' }}>Черновик</span>;
    }
  };

  if (isLoading) {
    return <div style={{ padding: '3rem', textAlign: 'center' }}>Загрузка вакансий...</div>;
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ color: 'var(--text-main)', fontSize: '1.75rem', marginBottom: '0.5rem' }}>Рекрутинг</h1>
          <p style={{ color: 'var(--text-muted)' }}>Управление вакансиями и наймом</p>
        </div>
        
        {isAdminOrHr && (
          <button 
            onClick={() => setIsModalOpen(true)}
            style={{
              display: 'flex', alignItems: 'center', gap: '0.5rem',
              padding: '0.75rem 1.25rem', backgroundColor: 'var(--color-primary)',
              color: 'white', border: 'none', borderRadius: 'var(--border-radius-md)',
              fontWeight: 500, cursor: 'pointer'
            }}
          >
            <Plus size={18} />
            Новая вакансия
          </button>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
        {vacancies?.map(vacancy => (
          <div key={vacancy.id} className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--border-radius-md)', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <div style={{ padding: '0.5rem', backgroundColor: 'var(--color-primary-light)', borderRadius: 'var(--border-radius-sm)', color: 'var(--color-primary)' }}>
                  <Briefcase size={20} />
                </div>
                {getStatusBadge(vacancy.status)}
              </div>
              
              {isAdminOrHr && (
                <div style={{ position: 'relative' }}>
                  {/* Simplistic action menu - in real app use dropdown component */}
                  <select 
                    value={vacancy.status}
                    onChange={(e) => updateStatusMutation.mutate({ id: vacancy.id, status: e.target.value as VacancyStatus })}
                    style={{ border: 'none', background: 'transparent', color: 'var(--text-muted)', cursor: 'pointer', outline: 'none' }}
                  >
                    <option value="DRAFT">Черновик</option>
                    <option value="OPEN">Открыть</option>
                    <option value="CLOSED">Закрыть</option>
                  </select>
                </div>
              )}
            </div>
            
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', color: 'var(--text-main)' }}>{vacancy.title}</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1.5rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
              {vacancy.description}
            </p>
            
            <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
              <div style={{ display: 'flex', gap: '1rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <Calendar size={16} />
                  <span>{new Date(vacancy.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
              
              <Link 
                to={`/recruiting/vacancies/${vacancy.id}`} 
                style={{ color: 'var(--color-primary)', textDecoration: 'none', fontWeight: 500, fontSize: '0.875rem' }}
              >
                Подробнее &rarr;
              </Link>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="glass-panel" style={{ padding: '2rem', borderRadius: 'var(--border-radius-lg)', width: '100%', maxWidth: '500px', backgroundColor: 'var(--bg-surface)' }}>
            <h2 style={{ marginBottom: '1.5rem', fontSize: '1.25rem' }}>Создать вакансию</h2>
            
            <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'grid', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Название должности</label>
                <input type="text" {...register('title')} style={inputStyle(errors.title)} />
                {errors.title && <span style={errorStyle}>{errors.title.message}</span>}
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Описание (Требования, условия)</label>
                <textarea {...register('description')} rows={5} style={{...inputStyle(errors.description), resize: 'none'}} />
                {errors.description && <span style={errorStyle}>{errors.description.message}</span>}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>ID Отдела (опционально)</label>
                  <input type="number" {...register('departmentId')} style={inputStyle(errors.departmentId)} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Статус</label>
                  <select {...register('status')} style={inputStyle(errors.status)}>
                    <option value="DRAFT">Черновик</option>
                    <option value="OPEN">Открыта</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} style={{ padding: '0.5rem 1rem', background: 'none', border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius-sm)', cursor: 'pointer' }}>
                  Отмена
                </button>
                <button type="submit" disabled={createMutation.isPending} style={{ padding: '0.5rem 1rem', backgroundColor: 'var(--color-primary)', color: 'white', border: 'none', borderRadius: 'var(--border-radius-sm)', cursor: 'pointer' }}>
                  Создать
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

export default VacancyList;
