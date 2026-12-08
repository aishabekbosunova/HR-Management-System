import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Trash2, Network } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useDepartments, useCreateDepartment, useDeleteDepartment } from '../hooks/useDepartments';
import { useEmployees } from '../hooks/useEmployees';

const departmentSchema = z.object({
  name: z.string().min(2, 'Название отдела слишком короткое'),
  parentId: z.any().optional(),
  managerId: z.any().optional(),
});

type DepartmentInputs = z.infer<typeof departmentSchema>;

const DepartmentList: React.FC = () => {
  const { user } = useAuthStore();
  const isAdminOrHr = user?.role === 'ADMIN' || user?.role === 'HR';
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data: departments, isLoading } = useDepartments();
  const { data: employees } = useEmployees();

  const createMutation = useCreateDepartment();
  const deleteMutation = useDeleteDepartment();

  const { register, handleSubmit, reset, formState: { errors } } = useForm<DepartmentInputs>({
    resolver: zodResolver(departmentSchema),
  });

  const onSubmit = (data: DepartmentInputs) => {
    const payload = {
      ...data,
      parentId: data.parentId ? Number(data.parentId) : undefined,
      managerId: data.managerId ? Number(data.managerId) : undefined,
    };
    createMutation.mutate(payload, {
      onSuccess: () => {
        setIsModalOpen(false);
        reset();
      },
    });
  };

  const handleDelete = (id: number) => {
    if (window.confirm('Вы уверены, что хотите удалить этот отдел?')) {
      deleteMutation.mutate(id);
    }
  };

  const getManagerName = (managerId?: number) => {
    if (!managerId || !employees) return 'Не назначен';
    const manager = employees.find(emp => emp.id === managerId);
    return manager ? `${manager.firstName} ${manager.lastName}` : 'Не назначен';
  };

  const getParentDeptName = (parentId?: number) => {
    if (!parentId || !departments) return '—';
    const parent = departments.find(d => d.id === parentId);
    return parent ? parent.name : '—';
  };

  if (isLoading) {
    return <div style={{ padding: '3rem', textAlign: 'center' }}>Загрузка структуры отделов...</div>;
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ color: 'var(--text-main)', fontSize: '1.75rem', marginBottom: '0.5rem' }}>Структура компании</h1>
          <p style={{ color: 'var(--text-muted)' }}>Управление отделами и руководителями</p>
        </div>

        {isAdminOrHr && (
          <button
            onClick={() => setIsModalOpen(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.75rem 1.25rem',
              backgroundColor: 'var(--color-primary)',
              color: 'white',
              border: 'none',
              borderRadius: 'var(--border-radius-md)',
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            <Plus size={18} />
            Добавить отдел
          </button>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
        {departments?.map(dept => (
          <div
            key={dept.id}
            className="glass-panel"
            style={{
              padding: '1.5rem',
              borderRadius: 'var(--border-radius-md)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ padding: '0.5rem', backgroundColor: 'var(--color-primary-light)', borderRadius: 'var(--border-radius-sm)', color: 'var(--color-primary)' }}>
                    <Network size={20} />
                  </div>
                  <h3 style={{ fontSize: '1.15rem', color: 'var(--text-main)', margin: 0 }}>{dept.name}</h3>
                </div>

                {isAdminOrHr && (
                  <button
                    onClick={() => handleDelete(dept.id)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--status-error)',
                      cursor: 'pointer',
                      opacity: 0.7,
                    }}
                    title="Удалить отдел"
                  >
                    <Trash2 size={18} />
                  </button>
                )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Руководитель:</span>
                  <strong style={{ color: 'var(--text-main)' }}>{getManagerName(dept.managerId)}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Родительский отдел:</span>
                  <span style={{ color: 'var(--text-main)' }}>{getParentDeptName(dept.parentId)}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="glass-panel" style={{ padding: '2rem', borderRadius: 'var(--border-radius-lg)', width: '100%', maxWidth: '450px', backgroundColor: 'var(--bg-surface)' }}>
            <h2 style={{ marginBottom: '1.5rem', fontSize: '1.25rem' }}>Создать новый отдел</h2>

            <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'grid', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Название отдела</label>
                <input type="text" {...register('name')} style={inputStyle(errors.name)} />
                {errors.name && <span style={errorStyle}>{errors.name.message}</span>}
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Родительский отдел (опционально)</label>
                <select {...register('parentId')} style={inputStyle(errors.parentId)}>
                  <option value="">Без родительского отдела</option>
                  {departments?.map(d => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Руководитель отдела (опционально)</label>
                <select {...register('managerId')} style={inputStyle(errors.managerId)}>
                  <option value="">Не назначен</option>
                  {employees?.map(emp => (
                    <option key={emp.id} value={emp.id}>{emp.firstName} {emp.lastName}</option>
                  ))}
                </select>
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
  width: '100%',
  padding: '0.75rem',
  borderRadius: 'var(--border-radius-sm)',
  border: `1px solid ${error ? 'var(--status-error)' : 'var(--border-color)'}`,
  backgroundColor: 'var(--bg-main)',
  color: 'var(--text-main)',
  outline: 'none',
  fontFamily: 'inherit',
});

const errorStyle = { color: 'var(--status-error)', fontSize: '0.75rem', marginTop: '0.25rem', display: 'block' };

export default DepartmentList;
