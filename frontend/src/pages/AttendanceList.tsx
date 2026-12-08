import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Clock, LogIn, LogOut, CalendarDays } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useMyProfile, useEmployees } from '../hooks/useEmployees';
import { useAttendanceReport, useClockIn, useClockOut } from '../hooks/useAttendance';


const clockInSchema = z.object({
  workType: z.enum(['OFFICE', 'REMOTE'] as const),
});

type ClockInInputs = z.infer<typeof clockInSchema>;

const AttendanceList: React.FC = () => {
  const { user } = useAuthStore();
  const isManagerOrHr = user?.role === 'ADMIN' || user?.role === 'HR' || user?.role === 'MANAGER';

  // State for report filters
  const [selectedReportEmployeeId, setReportEmployeeId] = useState<number | null>(null);
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(1); // Start of month
    return d.toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState(() => new Date().toISOString().split('T')[0]);

  // Data fetching
  const { data: myProfile, isLoading: isProfileLoading } = useMyProfile();
  const { data: employees } = useEmployees();

  // Default report employee is the current user until another one is chosen
  const reportEmployeeId = selectedReportEmployeeId ?? myProfile?.id ?? null;

  const { data: attendanceRecords, isLoading: isReportLoading } = useAttendanceReport(
    reportEmployeeId || 0,
    startDate,
    endDate
  );

  const clockInMutation = useClockIn();
  const clockOutMutation = useClockOut();

  const { register, handleSubmit } = useForm<ClockInInputs>({
    resolver: zodResolver(clockInSchema),
    defaultValues: { workType: 'OFFICE' }
  });

  const onClockIn = (data: ClockInInputs) => {
    clockInMutation.mutate(data);
  };

  const handleClockOut = () => {
    clockOutMutation.mutate();
  };

  const getWorkTypeBadge = (type: string) => {
    return (
      <span style={{
        padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 600,
        backgroundColor: type === 'REMOTE' ? 'var(--color-secondary-light)' : 'var(--color-primary-light)',
        color: type === 'REMOTE' ? 'var(--color-secondary)' : 'var(--color-primary)',
      }}>
        {type === 'REMOTE' ? 'Удаленно' : 'В офисе'}
      </span>
    );
  };

  const formatTime = (isoString?: string) => {
    if (!isoString) return '-';
    const date = new Date(isoString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const isClockedInToday = attendanceRecords?.some(record => {
    const recordDate = new Date(record.date).toDateString();
    const today = new Date().toDateString();
    return recordDate === today && record.clockIn && !record.clockOut;
  });

  const isClockedOutToday = attendanceRecords?.some(record => {
    const recordDate = new Date(record.date).toDateString();
    const today = new Date().toDateString();
    return recordDate === today && record.clockOut;
  });

  if (isProfileLoading) {
    return <div style={{ padding: '3rem', textAlign: 'center' }}>Загрузка...</div>;
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ color: 'var(--text-main)', fontSize: '1.75rem', marginBottom: '0.5rem' }}>Учет времени</h1>
          <p style={{ color: 'var(--text-muted)' }}>Трекинг рабочих часов и посещаемости</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
        {/* Left Column - Clock In/Out Action */}
        <div>
          <div className="glass-panel" style={{ padding: '2rem', borderRadius: 'var(--border-radius-lg)', textAlign: 'center' }}>
            <div style={{
              width: '80px', height: '80px', borderRadius: '50%',
              backgroundColor: 'var(--bg-main)', color: 'var(--color-primary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 1.5rem auto'
            }}>
              <Clock size={40} />
            </div>
            
            <h2 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Отметка времени</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', fontSize: '0.875rem' }}>
              Не забывайте отмечаться при начале и завершении рабочего дня.
            </p>

            {isClockedOutToday ? (
              <div style={{ padding: '1rem', backgroundColor: 'var(--status-success-bg)', color: 'var(--status-success)', borderRadius: 'var(--border-radius-md)', fontWeight: 500 }}>
                Рабочий день завершен. Отличная работа!
              </div>
            ) : isClockedInToday ? (
              <button 
                onClick={handleClockOut}
                disabled={clockOutMutation.isPending}
                style={{
                  width: '100%', padding: '1rem', backgroundColor: 'var(--status-warning)',
                  color: 'white', border: 'none', borderRadius: 'var(--border-radius-md)',
                  fontWeight: 600, fontSize: '1rem', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem'
                }}
              >
                <LogOut size={20} /> Завершить работу (Clock Out)
              </button>
            ) : (
              <form onSubmit={handleSubmit(onClockIn)} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <select {...register('workType')} style={{
                    width: '100%', padding: '0.75rem', borderRadius: 'var(--border-radius-sm)',
                    border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-main)', color: 'var(--text-main)', outline: 'none'
                  }}>
                    <option value="OFFICE">В офисе</option>
                    <option value="REMOTE">Удаленно</option>
                  </select>
                </div>
                <button 
                  type="submit"
                  disabled={clockInMutation.isPending}
                  style={{
                    width: '100%', padding: '1rem', backgroundColor: 'var(--status-success)',
                    color: 'white', border: 'none', borderRadius: 'var(--border-radius-md)',
                    fontWeight: 600, fontSize: '1rem', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem'
                  }}
                >
                  <LogIn size={20} /> Начать работу (Clock In)
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Right Column - Report Table */}
        <div className="glass-panel" style={{ padding: '2rem', borderRadius: 'var(--border-radius-lg)' }}>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <CalendarDays size={20} color="var(--color-primary)" />
            Табель учета рабочего времени
          </h2>

          {/* Filters */}
          <div style={{ display: 'grid', gridTemplateColumns: isManagerOrHr ? '1fr 1fr 1fr' : '1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
            {isManagerOrHr && (
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Сотрудник</label>
                <select 
                  value={reportEmployeeId || ''} 
                  onChange={(e) => setReportEmployeeId(Number(e.target.value))}
                  style={{ width: '100%', padding: '0.5rem', borderRadius: 'var(--border-radius-sm)', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-main)', color: 'var(--text-main)' }}
                >
                  {employees?.map(emp => (
                    <option key={emp.id} value={emp.id}>{emp.firstName} {emp.lastName}</option>
                  ))}
                </select>
              </div>
            )}
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>С даты</label>
              <input 
                type="date" 
                value={startDate} 
                onChange={(e) => setStartDate(e.target.value)}
                style={{ width: '100%', padding: '0.5rem', borderRadius: 'var(--border-radius-sm)', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-main)', color: 'var(--text-main)' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>По дату</label>
              <input 
                type="date" 
                value={endDate} 
                onChange={(e) => setEndDate(e.target.value)}
                style={{ width: '100%', padding: '0.5rem', borderRadius: 'var(--border-radius-sm)', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-main)', color: 'var(--text-main)' }}
              />
            </div>
          </div>

          {/* Table */}
          {isReportLoading ? (
            <div style={{ textAlign: 'center', padding: '2rem' }}>Загрузка отчета...</div>
          ) : attendanceRecords && attendanceRecords.length > 0 ? (
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead style={{ backgroundColor: 'var(--bg-main)' }}>
                <tr>
                  <th style={{ padding: '0.75rem 1rem', fontSize: '0.875rem', color: 'var(--text-muted)', fontWeight: 500, borderRadius: 'var(--border-radius-sm) 0 0 var(--border-radius-sm)' }}>Дата</th>
                  <th style={{ padding: '0.75rem 1rem', fontSize: '0.875rem', color: 'var(--text-muted)', fontWeight: 500 }}>Приход</th>
                  <th style={{ padding: '0.75rem 1rem', fontSize: '0.875rem', color: 'var(--text-muted)', fontWeight: 500 }}>Уход</th>
                  <th style={{ padding: '0.75rem 1rem', fontSize: '0.875rem', color: 'var(--text-muted)', fontWeight: 500, borderRadius: '0 var(--border-radius-sm) var(--border-radius-sm) 0' }}>Формат</th>
                </tr>
              </thead>
              <tbody>
                {attendanceRecords.map(record => (
                  <tr key={record.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '1rem', fontWeight: 500 }}>{record.date}</td>
                    <td style={{ padding: '1rem', color: 'var(--text-main)' }}>{formatTime(record.clockIn)}</td>
                    <td style={{ padding: '1rem', color: 'var(--text-main)' }}>{formatTime(record.clockOut)}</td>
                    <td style={{ padding: '1rem' }}>{getWorkTypeBadge(record.workType)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)', border: '1px dashed var(--border-color)', borderRadius: 'var(--border-radius-md)' }}>
              Нет данных о посещаемости за выбранный период
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AttendanceList;
