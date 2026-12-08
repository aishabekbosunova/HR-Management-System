import React from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useEmployees, useMyProfile } from '../hooks/useEmployees';
import { useDepartments } from '../hooks/useDepartments';
import { useVacancies } from '../hooks/useRecruiting';
import { usePendingLeaves, useMyLeaves } from '../hooks/useLeaves';
import { 
  Users, 
  Network, 
  Briefcase, 
  CalendarDays, 
  User, 
  Clock, 
  ArrowRight
} from 'lucide-react';

const Dashboard: React.FC = () => {
  const { user } = useAuthStore();
  const isAdminOrHr = user?.role === 'ADMIN' || user?.role === 'HR';
  const isManager = user?.role === 'MANAGER';

  // Fetch data conditionally/globally
  const { data: employees } = useEmployees(undefined);
  const { data: departments } = useDepartments();
  const { data: vacancies } = useVacancies();
  const { data: pendingLeaves } = usePendingLeaves();
  const { data: myLeaves } = useMyLeaves();
  const { data: myProfile } = useMyProfile();

  // Statistics calculations
  const totalEmployees = employees?.length || 0;
  const totalDepartments = departments?.length || 0;
  const openVacancies = vacancies?.filter(v => v.status === 'OPEN').length || 0;
  const totalPendingLeaves = pendingLeaves?.length || 0;

  const myApprovedLeaves = myLeaves?.filter(l => l.status === 'APPROVED').length || 0;
  const myPendingLeaves = myLeaves?.filter(l => l.status === 'PENDING').length || 0;

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      {/* Welcome header */}
      <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ color: 'var(--text-main)', fontSize: '2rem', fontWeight: 700, marginBottom: '0.5rem' }}>Дашборд</h1>
          <p style={{ color: 'var(--text-muted)' }}>
            Рады видеть вас снова, {myProfile ? `${myProfile.firstName} ${myProfile.lastName}` : user?.username}!
          </p>
        </div>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          padding: '0.5rem 1rem',
          backgroundColor: 'var(--color-primary-light)',
          color: 'var(--color-primary)',
          borderRadius: '9999px',
          fontSize: '0.875rem',
          fontWeight: 600
        }}>
          <User size={16} />
          <span>Роль: {user?.role}</span>
        </div>
      </div>

      {/* Admin / HR Dashboard view */}
      {(isAdminOrHr || isManager) && (
        <div style={{ marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '1rem', fontWeight: 600 }}>
            Сводка по компании
          </h2>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '1.5rem'
          }}>
            {/* Stat Card 1 */}
            <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--border-radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <h4 style={{ color: 'var(--text-muted)', fontSize: '0.875rem', textTransform: 'uppercase', margin: 0, fontWeight: 500 }}>Сотрудники</h4>
                <p style={{ fontSize: '2rem', fontWeight: 700, margin: '0.5rem 0 0 0', color: 'var(--text-main)' }}>{totalEmployees}</p>
              </div>
              <div style={{ padding: '0.75rem', backgroundColor: 'var(--color-primary-light)', color: 'var(--color-primary)', borderRadius: 'var(--border-radius-sm)' }}>
                <Users size={24} />
              </div>
            </div>

            {/* Stat Card 2 */}
            <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--border-radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <h4 style={{ color: 'var(--text-muted)', fontSize: '0.875rem', textTransform: 'uppercase', margin: 0, fontWeight: 500 }}>Отделы</h4>
                <p style={{ fontSize: '2rem', fontWeight: 700, margin: '0.5rem 0 0 0', color: 'var(--text-main)' }}>{totalDepartments}</p>
              </div>
              <div style={{ padding: '0.75rem', backgroundColor: 'var(--color-primary-light)', color: 'var(--color-primary)', borderRadius: 'var(--border-radius-sm)' }}>
                <Network size={24} />
              </div>
            </div>

            {/* Stat Card 3 */}
            <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--border-radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <h4 style={{ color: 'var(--text-muted)', fontSize: '0.875rem', textTransform: 'uppercase', margin: 0, fontWeight: 500 }}>Вакансии</h4>
                <p style={{ fontSize: '2rem', fontWeight: 700, margin: '0.5rem 0 0 0', color: 'var(--text-main)' }}>{openVacancies}</p>
              </div>
              <div style={{ padding: '0.75rem', backgroundColor: 'rgba(245, 158, 11, 0.1)', color: 'rgb(245, 158, 11)', borderRadius: 'var(--border-radius-sm)' }}>
                <Briefcase size={24} />
              </div>
            </div>

            {/* Stat Card 4 */}
            <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--border-radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <h4 style={{ color: 'var(--text-muted)', fontSize: '0.875rem', textTransform: 'uppercase', margin: 0, fontWeight: 500 }}>Запросы отпусков</h4>
                <p style={{ fontSize: '2rem', fontWeight: 700, margin: '0.5rem 0 0 0', color: 'var(--text-main)' }}>{totalPendingLeaves}</p>
              </div>
              <div style={{ padding: '0.75rem', backgroundColor: 'var(--status-success-bg)', color: 'var(--status-success)', borderRadius: 'var(--border-radius-sm)' }}>
                <CalendarDays size={24} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main dashboard content area */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem', marginTop: '2rem' }}>
        {/* Left main block */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {/* User profile card or greeting */}
          {myProfile && (
            <div className="glass-panel" style={{ padding: '2rem', borderRadius: 'var(--border-radius-lg)', display: 'flex', gap: '2rem', alignItems: 'center' }}>
              <div style={{
                width: '80px',
                height: '80px',
                borderRadius: '50%',
                backgroundColor: 'var(--color-primary-light)',
                color: 'var(--color-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '2rem',
                fontWeight: 'bold'
              }}>
                {myProfile.firstName[0]}{myProfile.lastName[0]}
              </div>
              <div style={{ flex: 1 }}>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '0.25rem' }}>
                  {myProfile.firstName} {myProfile.lastName}
                </h3>
                <p style={{ color: 'var(--text-muted)', margin: 0 }}>
                  {myProfile.position} &bull; {myProfile.departmentName || 'Без отдела'}
                </p>
                <div style={{ display: 'flex', gap: '1.5rem', marginTop: '1rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                  <span>Email: <strong style={{ color: 'var(--text-main)' }}>{myProfile.email}</strong></span>
                  <span>Телефон: <strong style={{ color: 'var(--text-main)' }}>{myProfile.phone || '—'}</strong></span>
                </div>
              </div>
            </div>
          )}

          {/* Quick Links / Actions */}
          <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--border-radius-lg)' }}>
            <h3 style={{ fontSize: '1.15rem', color: 'var(--text-main)', marginBottom: '1.25rem', fontWeight: 600 }}>Быстрые действия</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
              <Link to="/attendance" style={actionBtnStyle}>
                <Clock size={20} />
                <span>Отметить время</span>
              </Link>
              <Link to="/leaves" style={actionBtnStyle}>
                <CalendarDays size={20} />
                <span>Подать на отпуск</span>
              </Link>
              {isAdminOrHr && (
                <Link to="/employees/new" style={actionBtnStyle}>
                  <Users size={20} />
                  <span>Добавить сотрудника</span>
                </Link>
              )}
              {isAdminOrHr && (
                <Link to="/recruiting" style={actionBtnStyle}>
                  <Briefcase size={20} />
                  <span>Открыть вакансию</span>
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Right side bar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {/* Leaves Summary Card */}
          <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--border-radius-lg)' }}>
            <h3 style={{ fontSize: '1.15rem', color: 'var(--text-main)', marginBottom: '1.25rem', fontWeight: 600 }}>Мои отпуска</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', backgroundColor: 'var(--bg-main)', borderRadius: 'var(--border-radius-sm)' }}>
                <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Одобрено</span>
                <span style={{ fontWeight: 600, color: 'var(--status-success)' }}>{myApprovedLeaves}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', backgroundColor: 'var(--bg-main)', borderRadius: 'var(--border-radius-sm)' }}>
                <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>В ожидании</span>
                <span style={{ fontWeight: 600, color: 'orange' }}>{myPendingLeaves}</span>
              </div>
            </div>
            <Link to="/leaves" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--color-primary)', fontSize: '0.875rem', textDecoration: 'none', marginTop: '1rem', fontWeight: 500 }}>
              Перейти к отпускам <ArrowRight size={14} />
            </Link>
          </div>

          {/* System status */}
          <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--border-radius-lg)', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h3 style={{ fontSize: '1.15rem', color: 'var(--text-main)', margin: 0, fontWeight: 600 }}>Статус сервисов</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--status-success)', fontSize: '0.875rem', fontWeight: 500 }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--status-success)', display: 'inline-block' }}></span>
              Все системы работают в штатном режиме
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const actionBtnStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '0.75rem',
  padding: '1.25rem 1rem',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--border-radius-md)',
  color: 'var(--text-main)',
  textDecoration: 'none',
  textAlign: 'center',
  fontSize: '0.875rem',
  fontWeight: 500,
  transition: 'all var(--transition-fast)',
  backgroundColor: 'var(--bg-main)',
};

export default Dashboard;
