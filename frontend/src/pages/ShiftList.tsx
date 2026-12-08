import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Clock, Plus, ArrowLeft, ArrowRight } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useEmployees, useMyProfile } from '../hooks/useEmployees';
import { useEmployeeShifts, useCreateShift } from '../hooks/useShifts';

const shiftSchema = z.object({
  employeeId: z.any(),
  date: z.string().min(1, 'Выберите дату'),
  startTime: z.string().min(1, 'Выберите время начала'),
  endTime: z.string().min(1, 'Выберите время окончания'),
});

type ShiftInputs = z.infer<typeof shiftSchema>;

const getStartAndEndOfWeek = (date: Date) => {
  const day = date.getDay();
  const diff = date.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
  const start = new Date(date.setDate(diff));
  const end = new Date(date.setDate(diff + 6));
  
  const formatDate = (d: Date) => d.toISOString().split('T')[0];
  return {
    startDate: formatDate(start),
    endDate: formatDate(end),
  };
};

const ShiftList: React.FC = () => {
  const { user } = useAuthStore();
  const isAdminOrHrOrManager = user?.role === 'ADMIN' || user?.role === 'HR' || user?.role === 'MANAGER';

  const [currentWeekDate, setCurrentWeekDate] = useState(new Date());
  const { startDate, endDate } = getStartAndEndOfWeek(new Date(currentWeekDate));

  const [chosenEmployeeId, setSelectedEmployeeId] = useState<number | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data: myProfile } = useMyProfile();
  const { data: employees } = useEmployees();

  // Default employee until one is chosen
  const defaultEmployeeId = myProfile?.id && !isAdminOrHrOrManager
    ? myProfile.id
    : employees?.[0]?.id ?? null;
  const selectedEmployeeId = chosenEmployeeId ?? defaultEmployeeId;

  const { data: shifts, isLoading: isShiftsLoading } = useEmployeeShifts(
    selectedEmployeeId || 0,
    startDate,
    endDate
  );

  const createShiftMutation = useCreateShift();

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<ShiftInputs>({
    resolver: zodResolver(shiftSchema),
  });

  const onSubmit = (data: ShiftInputs) => {
    const payload = {
      ...data,
      employeeId: Number(data.employeeId),
    };
    createShiftMutation.mutate(payload, {
      onSuccess: () => {
        setIsModalOpen(false);
        reset();
      },
    });
  };

  const handlePrevWeek = () => {
    const d = new Date(currentWeekDate);
    d.setDate(d.getDate() - 7);
    setCurrentWeekDate(d);
  };

  const handleNextWeek = () => {
    const d = new Date(currentWeekDate);
    d.setDate(d.getDate() + 7);
    setCurrentWeekDate(d);
  };

  // Generate 7 days of the week for display
  const getDaysArray = () => {
    const days = [];
    const current = new Date(startDate);
    for (let i = 0; i < 7; i++) {
      days.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }
    return days;
  };

  const days = getDaysArray();

  const getShiftForDay = (dayStr: string) => {
    return shifts?.filter(s => s.date === dayStr) || [];
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ color: 'var(--text-main)', fontSize: '1.75rem', marginBottom: '0.5rem' }}>Смены и расписание</h1>
          <p style={{ color: 'var(--text-muted)' }}>Планирование рабочего времени сотрудников</p>
        </div>

        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          {isAdminOrHrOrManager && (
            <select
              value={selectedEmployeeId || ''}
              onChange={(e) => setSelectedEmployeeId(Number(e.target.value))}
              style={{
                padding: '0.75rem',
                borderRadius: 'var(--border-radius-md)',
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-main)',
              }}
            >
              <option value="" disabled>Выберите сотрудника</option>
              {employees?.map(emp => (
                <option key={emp.id} value={emp.id}>
                  {emp.firstName} {emp.lastName} ({emp.position})
                </option>
              ))}
            </select>
          )}

          {isAdminOrHrOrManager && (
            <button
              onClick={() => {
                if (selectedEmployeeId) {
                  setValue('employeeId', selectedEmployeeId);
                }
                setIsModalOpen(true);
              }}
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
              Назначить смену
            </button>
          )}
        </div>
      </div>

      {/* Week Navigation */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', backgroundColor: 'var(--bg-surface)', padding: '1rem', borderRadius: 'var(--border-radius-md)', border: '1px solid var(--border-color)' }}>
        <button onClick={handlePrevWeek} style={{ background: 'none', border: 'none', color: 'var(--text-main)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
          <ArrowLeft size={16} /> Предыдущая неделя
        </button>
        <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>
          {new Date(startDate).toLocaleDateString()} — {new Date(endDate).toLocaleDateString()}
        </span>
        <button onClick={handleNextWeek} style={{ background: 'none', border: 'none', color: 'var(--text-main)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
          Следующая неделя <ArrowRight size={16} />
        </button>
      </div>

      {/* Schedule Calendar Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '1rem' }}>
        {days.map((day, idx) => {
          const dayStr = day.toISOString().split('T')[0];
          const dayShifts = getShiftForDay(dayStr);
          const isToday = new Date().toISOString().split('T')[0] === dayStr;

          return (
            <div
              key={idx}
              className="glass-panel"
              style={{
                minHeight: '200px',
                borderRadius: 'var(--border-radius-md)',
                padding: '1rem',
                display: 'flex',
                flexDirection: 'column',
                border: isToday ? '2px solid var(--color-primary)' : '1px solid var(--border-color)',
                backgroundColor: isToday ? 'rgba(var(--color-primary-rgb), 0.05)' : 'var(--bg-surface)',
              }}
            >
              <div style={{ textAlign: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '0.75rem' }}>
                <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 600 }}>
                  {day.toLocaleDateString('ru-RU', { weekday: 'short' })}
                </div>
                <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: isToday ? 'var(--color-primary)' : 'var(--text-main)' }}>
                  {day.getDate()}
                </div>
              </div>

              {isShiftsLoading ? (
                <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '1rem' }}>Загрузка...</div>
              ) : dayShifts.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {dayShifts.map(shift => (
                    <div
                      key={shift.id}
                      style={{
                        padding: '0.5rem',
                        backgroundColor: 'var(--color-primary-light)',
                        borderLeft: '3px solid var(--color-primary)',
                        borderRadius: '4px',
                        fontSize: '0.75rem',
                      }}
                    >
                      <div style={{ fontWeight: 'bold', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <Clock size={12} /> {shift.startTime.slice(0, 5)} - {shift.endTime.slice(0, 5)}
                      </div>
                      <div style={{ color: 'var(--text-main)', marginTop: '0.25rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {shift.employeeName}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.875rem', color: 'var(--text-muted)', fontStyle: 'italic', textAlign: 'center' }}>
                  Нет смен
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="glass-panel" style={{ padding: '2rem', borderRadius: 'var(--border-radius-lg)', width: '100%', maxWidth: '450px', backgroundColor: 'var(--bg-surface)' }}>
            <h2 style={{ marginBottom: '1.5rem', fontSize: '1.25rem' }}>Назначить смену</h2>

            <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'grid', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Сотрудник</label>
                <select {...register('employeeId')} style={inputStyle(errors.employeeId)}>
                  <option value="">Выберите сотрудника</option>
                  {employees?.map(emp => (
                    <option key={emp.id} value={emp.id}>{emp.firstName} {emp.lastName}</option>
                  ))}
                </select>
                {errors.employeeId?.message && <span style={errorStyle}>{String(errors.employeeId.message)}</span>}
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Дата</label>
                <input type="date" {...register('date')} style={inputStyle(errors.date)} />
                {errors.date?.message && <span style={errorStyle}>{String(errors.date.message)}</span>}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Время начала</label>
                  <input type="time" {...register('startTime')} style={inputStyle(errors.startTime)} />
                  {errors.startTime?.message && <span style={errorStyle}>{String(errors.startTime.message)}</span>}
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Время окончания</label>
                  <input type="time" {...register('endTime')} style={inputStyle(errors.endTime)} />
                  {errors.endTime?.message && <span style={errorStyle}>{String(errors.endTime.message)}</span>}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} style={{ padding: '0.5rem 1rem', background: 'none', border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius-sm)', cursor: 'pointer' }}>
                  Отмена
                </button>
                <button type="submit" disabled={createShiftMutation.isPending} style={{ padding: '0.5rem 1rem', backgroundColor: 'var(--color-primary)', color: 'white', border: 'none', borderRadius: 'var(--border-radius-sm)', cursor: 'pointer' }}>
                  Назначить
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

export default ShiftList;
