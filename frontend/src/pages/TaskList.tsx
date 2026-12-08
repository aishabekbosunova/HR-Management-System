import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle, Circle, Plus, ListTodo, Calendar, User } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useDepartmentTasks, useCreateTask, useCompleteTask } from '../hooks/useTasks';
import { useMyProfile, useEmployees } from '../hooks/useEmployees';
import { useDepartments } from '../hooks/useDepartments';

const taskSchema = z.object({
  title: z.string().min(3, 'Название должно быть не менее 3 символов'),
  description: z.string().optional(),
  departmentId: z.any(),
  assignedToId: z.any().optional(),
  dueDate: z.string().optional(),
});

type TaskInputs = z.infer<typeof taskSchema>;

const TaskList: React.FC = () => {
  const { user } = useAuthStore();
  const isAdminOrManager = user?.role === 'ADMIN' || user?.role === 'MANAGER';
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [chosenDepartmentId, setSelectedDepartmentId] = useState<number | null>(null);

  const { data: myProfile } = useMyProfile();
  const { data: departments } = useDepartments();

  // Default department until one is chosen
  const defaultDepartmentId = myProfile?.departmentId
    ?? (user?.role === 'ADMIN' ? departments?.[0]?.id : undefined)
    ?? null;
  const selectedDepartmentId = chosenDepartmentId ?? defaultDepartmentId;

  const { data: employees } = useEmployees(selectedDepartmentId || undefined);

  const { data: tasks, isLoading: isTasksLoading } = useDepartmentTasks(selectedDepartmentId || 0);
  const createMutation = useCreateTask();
  const completeMutation = useCompleteTask();

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<TaskInputs>({
    resolver: zodResolver(taskSchema),
  });

  // Automatically set department ID in form when opening modal
  useEffect(() => {
    if (isModalOpen && selectedDepartmentId) {
      setValue('departmentId', selectedDepartmentId);
    }
  }, [isModalOpen, selectedDepartmentId, setValue]);

  const onSubmit = (data: TaskInputs) => {
    const payload = {
      ...data,
      departmentId: Number(data.departmentId),
      assignedToId: data.assignedToId ? Number(data.assignedToId) : undefined
    };
    createMutation.mutate(payload, {
      onSuccess: () => {
        setIsModalOpen(false);
        reset();
      }
    });
  };

  const handleComplete = (id: number) => {
    completeMutation.mutate(id);
  };

  const activeTasks = tasks?.filter(t => !t.isCompleted) || [];
  const completedTasks = tasks?.filter(t => t.isCompleted) || [];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ color: 'var(--text-main)', fontSize: '1.75rem', marginBottom: '0.5rem' }}>Задачи отдела</h1>
          <p style={{ color: 'var(--text-muted)' }}>Управление поручениями и дедлайнами</p>
        </div>
        
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          {(user?.role === 'ADMIN' || user?.role === 'HR') && (
            <select 
              value={selectedDepartmentId || ''} 
              onChange={(e) => setSelectedDepartmentId(Number(e.target.value))}
              style={{ padding: '0.75rem', borderRadius: 'var(--border-radius-md)', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-surface)', color: 'var(--text-main)' }}
            >
              <option value="" disabled>Выберите отдел</option>
              {departments?.map(d => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          )}

          {isAdminOrManager && (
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
              Новая задача
            </button>
          )}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        {/* Active Tasks Column */}
        <div>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ListTodo size={20} color="var(--color-primary)" />
            В работе ({activeTasks.length})
          </h2>

          {isTasksLoading ? (
            <p>Загрузка задач...</p>
          ) : activeTasks.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {activeTasks.map(task => (
                <div key={task.id} className="glass-panel" style={{ padding: '1.25rem', borderRadius: 'var(--border-radius-md)', display: 'flex', gap: '1rem' }}>
                  <button 
                    onClick={() => handleComplete(task.id)}
                    disabled={completeMutation.isPending}
                    style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 0, marginTop: '0.25rem' }}
                    title="Завершить"
                  >
                    <Circle size={24} />
                  </button>
                  <div style={{ flex: 1 }}>
                    <h3 style={{ fontSize: '1.125rem', marginBottom: '0.5rem', color: 'var(--text-main)' }}>{task.title}</h3>
                    {task.description && (
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1rem' }}>{task.description}</p>
                    )}
                    <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                      {task.dueDate && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <Calendar size={14} /> {task.dueDate}
                        </div>
                      )}
                      {task.assignedToName && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <User size={14} /> {task.assignedToName}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ padding: '2rem', textAlign: 'center', backgroundColor: 'var(--bg-surface)', border: '1px dashed var(--border-color)', borderRadius: 'var(--border-radius-md)', color: 'var(--text-muted)' }}>
              Нет активных задач
            </div>
          )}
        </div>

        {/* Completed Tasks Column */}
        <div>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.5rem', opacity: 0.7 }}>
            <CheckCircle size={20} color="var(--status-success)" />
            Завершенные ({completedTasks.length})
          </h2>

          {completedTasks.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {completedTasks.map(task => (
                <div key={task.id} style={{ padding: '1.25rem', borderRadius: 'var(--border-radius-md)', backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-color)', opacity: 0.7, display: 'flex', gap: '1rem' }}>
                  <div style={{ color: 'var(--status-success)', marginTop: '0.25rem' }}>
                    <CheckCircle size={24} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.125rem', marginBottom: '0.5rem', color: 'var(--text-muted)', textDecoration: 'line-through' }}>{task.title}</h3>
                    {task.assignedToName && (
                      <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                        Выполнил(а): {task.assignedToName}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              Нет завершенных задач
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="glass-panel" style={{ padding: '2rem', borderRadius: 'var(--border-radius-lg)', width: '100%', maxWidth: '500px', backgroundColor: 'var(--bg-surface)' }}>
            <h2 style={{ marginBottom: '1.5rem', fontSize: '1.25rem' }}>Новая задача</h2>
            
            <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'grid', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Название</label>
                <input type="text" {...register('title')} style={inputStyle(errors.title)} />
                {errors.title && <span style={errorStyle}>{errors.title.message}</span>}
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Описание</label>
                <textarea {...register('description')} rows={3} style={{...inputStyle(errors.description), resize: 'none'}} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Исполнитель (опционально)</label>
                  <select {...register('assignedToId')} style={inputStyle(errors.assignedToId)}>
                    <option value="">Не назначен</option>
                    {employees?.map(emp => (
                      <option key={emp.id} value={emp.id}>{emp.firstName} {emp.lastName}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Дедлайн</label>
                  <input type="date" {...register('dueDate')} style={inputStyle(errors.dueDate)} />
                </div>
              </div>

              {/* Hidden field for departmentId */}
              <input type="hidden" {...register('departmentId')} />

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} style={{ padding: '0.5rem 1rem', background: 'none', border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius-sm)', cursor: 'pointer' }}>
                  Отмена
                </button>
                <button type="submit" disabled={createMutation.isPending} style={{ padding: '0.5rem 1rem', backgroundColor: 'var(--color-primary)', color: 'white', border: 'none', borderRadius: 'var(--border-radius-sm)', cursor: 'pointer' }}>
                  Сохранить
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

export default TaskList;
