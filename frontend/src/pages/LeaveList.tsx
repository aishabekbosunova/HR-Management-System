import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Calendar, Check, X, Clock, Plus } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { 
  useMyLeaves, 
  usePendingLeaves, 
  useCreateLeave, 
  useApproveLeave, 
  useRejectLeave 
} from '../hooks/useLeaves';

const leaveSchema = z.object({
  startDate: z.string().min(1, 'Укажите дату начала'),
  endDate: z.string().min(1, 'Укажите дату окончания'),
  type: z.enum(['VACATION', 'SICK', 'UNPAID'] as const),
  comments: z.string().optional(),
});

type LeaveFormInputs = z.infer<typeof leaveSchema>;

const LeaveList: React.FC = () => {
  const { user } = useAuthStore();
  const isManagerOrHr = user?.role === 'ADMIN' || user?.role === 'HR' || user?.role === 'MANAGER';

  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data: myLeaves, isLoading: isLoadingMy } = useMyLeaves();
  const { data: pendingLeaves, isLoading: isLoadingPending } = usePendingLeaves();

  const createMutation = useCreateLeave();
  const approveMutation = useApproveLeave();
  const rejectMutation = useRejectLeave();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<LeaveFormInputs>({
    resolver: zodResolver(leaveSchema),
    defaultValues: {
      type: 'VACATION',
    }
  });

  const onSubmit = (data: LeaveFormInputs) => {
    createMutation.mutate(data, {
      onSuccess: () => {
        setIsModalOpen(false);
        reset();
      }
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'APPROVED':
        return <span style={{ padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 600, backgroundColor: 'var(--status-success-bg)', color: 'var(--status-success)' }}>Одобрен</span>;
      case 'REJECTED':
        return <span style={{ padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 600, backgroundColor: 'var(--status-error-bg)', color: 'var(--status-error)' }}>Отклонен</span>;
      default:
        return <span style={{ padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 600, backgroundColor: 'var(--status-warning-bg)', color: 'var(--status-warning)' }}>Ожидает</span>;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'VACATION': return 'Оплачиваемый отпуск';
      case 'SICK': return 'Больничный';
      case 'UNPAID': return 'За свой счет';
      default: return type;
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ color: 'var(--text-main)', fontSize: '1.75rem', marginBottom: '0.5rem' }}>Отпуска</h1>
          <p style={{ color: 'var(--text-muted)' }}>Управление заявками на отпуск и больничными</p>
        </div>
        
        <button 
          onClick={() => setIsModalOpen(true)}
          style={{
            display: 'flex', alignItems: 'center', gap: '0.5rem',
            padding: '0.75rem 1.25rem', backgroundColor: 'var(--color-primary)',
            color: 'white', border: 'none', borderRadius: 'var(--border-radius-md)',
            fontWeight: 500, cursor: 'pointer', transition: 'background-color var(--transition-fast)'
          }}
        >
          <Plus size={18} />
          Подать заявку
        </button>
      </div>

      <div style={{ display: 'grid', gap: '2rem' }}>
        {/* Мои заявки */}
        <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--border-radius-md)' }}>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Calendar size={20} color="var(--color-primary)" />
            Мои заявки
          </h2>

          {isLoadingMy ? (
            <p>Загрузка...</p>
          ) : myLeaves && myLeaves.length > 0 ? (
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                  <th style={{ paddingBottom: '1rem' }}>Тип</th>
                  <th style={{ paddingBottom: '1rem' }}>Период</th>
                  <th style={{ paddingBottom: '1rem' }}>Статус</th>
                  <th style={{ paddingBottom: '1rem' }}>Комментарий</th>
                </tr>
              </thead>
              <tbody>
                {myLeaves.map(leave => (
                  <tr key={leave.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '1rem 0', fontWeight: 500 }}>{getTypeLabel(leave.type)}</td>
                    <td style={{ padding: '1rem 0', color: 'var(--text-muted)' }}>{leave.startDate} — {leave.endDate}</td>
                    <td style={{ padding: '1rem 0' }}>{getStatusBadge(leave.status)}</td>
                    <td style={{ padding: '1rem 0', color: 'var(--text-muted)' }}>{leave.comments || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p style={{ color: 'var(--text-muted)' }}>У вас пока нет заявок на отпуск.</p>
          )}
        </div>

        {/* Заявки на рассмотрении (только для менеджеров/HR) */}
        {isManagerOrHr && (
          <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--border-radius-md)' }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Clock size={20} color="var(--status-warning)" />
              Требуют вашего решения
            </h2>

            {isLoadingPending ? (
              <p>Загрузка...</p>
            ) : pendingLeaves && pendingLeaves.length > 0 ? (
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                    <th style={{ paddingBottom: '1rem' }}>Сотрудник</th>
                    <th style={{ paddingBottom: '1rem' }}>Тип</th>
                    <th style={{ paddingBottom: '1rem' }}>Период</th>
                    <th style={{ paddingBottom: '1rem', textAlign: 'right' }}>Действия</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingLeaves.map(leave => (
                    <tr key={leave.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <td style={{ padding: '1rem 0', fontWeight: 500 }}>{leave.employeeName}</td>
                      <td style={{ padding: '1rem 0', color: 'var(--text-muted)' }}>{getTypeLabel(leave.type)}</td>
                      <td style={{ padding: '1rem 0', color: 'var(--text-muted)' }}>{leave.startDate} — {leave.endDate}</td>
                      <td style={{ padding: '1rem 0', textAlign: 'right' }}>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                          <button 
                            onClick={() => approveMutation.mutate(leave.id)}
                            disabled={approveMutation.isPending}
                            style={{ padding: '0.5rem', backgroundColor: 'var(--status-success-bg)', color: 'var(--status-success)', border: 'none', borderRadius: 'var(--border-radius-sm)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                          >
                            <Check size={16} /> Одобрить
                          </button>
                          <button 
                            onClick={() => rejectMutation.mutate(leave.id)}
                            disabled={rejectMutation.isPending}
                            style={{ padding: '0.5rem', backgroundColor: 'var(--status-error-bg)', color: 'var(--status-error)', border: 'none', borderRadius: 'var(--border-radius-sm)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                          >
                            <X size={16} /> Отклонить
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p style={{ color: 'var(--text-muted)' }}>Нет заявок, ожидающих вашего решения.</p>
            )}
          </div>
        )}
      </div>

      {/* Modal for new leave */}
      {isModalOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
          <div className="glass-panel" style={{
            padding: '2rem', borderRadius: 'var(--border-radius-lg)', width: '100%', maxWidth: '500px',
            backgroundColor: 'var(--bg-surface)'
          }}>
            <h2 style={{ marginBottom: '1.5rem', fontSize: '1.25rem' }}>Новая заявка на отпуск</h2>
            
            <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'grid', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Тип отпуска</label>
                <select {...register('type')} style={inputStyle(errors.type)}>
                  <option value="VACATION">Оплачиваемый отпуск</option>
                  <option value="SICK">Больничный</option>
                  <option value="UNPAID">За свой счет</option>
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Начало</label>
                  <input type="date" {...register('startDate')} style={inputStyle(errors.startDate)} />
                  {errors.startDate && <span style={errorStyle}>{errors.startDate.message}</span>}
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Конец</label>
                  <input type="date" {...register('endDate')} style={inputStyle(errors.endDate)} />
                  {errors.endDate && <span style={errorStyle}>{errors.endDate.message}</span>}
                </div>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Комментарий (необязательно)</label>
                <textarea {...register('comments')} rows={3} style={{...inputStyle(errors.comments), resize: 'none'}} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  style={{ padding: '0.5rem 1rem', background: 'none', border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius-sm)', cursor: 'pointer' }}
                >
                  Отмена
                </button>
                <button 
                  type="submit"
                  disabled={createMutation.isPending}
                  style={{ padding: '0.5rem 1rem', backgroundColor: 'var(--color-primary)', color: 'white', border: 'none', borderRadius: 'var(--border-radius-sm)', cursor: 'pointer' }}
                >
                  Отправить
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
  width: '100%',
  padding: '0.75rem',
  borderRadius: 'var(--border-radius-sm)',
  border: `1px solid ${error ? 'var(--status-error)' : 'var(--border-color)'}`,
  backgroundColor: 'var(--bg-main)',
  color: 'var(--text-main)',
  outline: 'none',
  fontFamily: 'inherit'
});

const errorStyle = {
  color: 'var(--status-error)',
  fontSize: '0.75rem',
  marginTop: '0.25rem',
  display: 'block'
};

export default LeaveList;
