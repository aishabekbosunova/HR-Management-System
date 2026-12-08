import React from 'react';
import { useMyProfile } from '../hooks/useEmployees';
import { useMyLeaves } from '../hooks/useLeaves';
import { useAuthStore } from '../store/authStore';
import { Mail, Phone, Briefcase, Clock } from 'lucide-react';

const Profile: React.FC = () => {
  const { user } = useAuthStore();
  const { data: myProfile, isLoading } = useMyProfile();
  const { data: myLeaves } = useMyLeaves();

  if (isLoading) {
    return <div style={{ padding: '3rem', textAlign: 'center' }}>Загрузка профиля...</div>;
  }

  if (!myProfile) {
    return <div style={{ padding: '3rem', textAlign: 'center' }}>Не удалось загрузить данные профиля</div>;
  }

  // Active / Approved Leaves
  const activeLeaves = myLeaves?.filter(l => l.status === 'APPROVED') || [];

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ color: 'var(--text-main)', fontSize: '1.75rem', marginBottom: '0.5rem' }}>Личный профиль</h1>
        <p style={{ color: 'var(--text-muted)' }}>Информация о вашей учетной записи и занятости</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
        {/* Left Column: Avatar & Main info */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="glass-panel" style={{ padding: '2rem', borderRadius: 'var(--border-radius-lg)', textAlign: 'center' }}>
            <div style={{
              width: '100px',
              height: '100px',
              borderRadius: '50%',
              backgroundColor: 'var(--color-primary-light)',
              color: 'var(--color-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '2.5rem',
              fontWeight: 'bold',
              margin: '0 auto 1.5rem auto'
            }}>
              {myProfile.firstName[0]}{myProfile.lastName[0]}
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-main)', margin: '0 0 0.5rem 0' }}>
              {myProfile.firstName} {myProfile.lastName}
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', margin: '0 0 1rem 0' }}>
              {myProfile.position}
            </p>
            <span style={{
              padding: '0.25rem 0.75rem',
              backgroundColor: 'var(--border-color)',
              color: 'var(--text-muted)',
              borderRadius: '9999px',
              fontSize: '0.75rem',
              fontWeight: 600,
              textTransform: 'uppercase'
            }}>
              {user?.role}
            </span>
          </div>

          <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--border-radius-lg)', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h4 style={{ margin: 0, fontSize: '0.875rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Контакты</h4>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.875rem', color: 'var(--text-main)' }}>
              <Mail size={16} color="var(--text-muted)" />
              <span>{myProfile.email}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.875rem', color: 'var(--text-main)' }}>
              <Phone size={16} color="var(--text-muted)" />
              <span>{myProfile.phone || '—'}</span>
            </div>
          </div>
        </div>

        {/* Right Column: Work details */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="glass-panel" style={{ padding: '2rem', borderRadius: 'var(--border-radius-lg)' }}>
            <h3 style={{ fontSize: '1.15rem', color: 'var(--text-main)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
              <Briefcase size={20} color="var(--color-primary)" />
              Детали трудоустройства
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              <div>
                <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Отдел</span>
                <strong style={{ fontSize: '1rem', color: 'var(--text-main)' }}>{myProfile.departmentName || 'Без отдела'}</strong>
              </div>
              <div>
                <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Зарплата (ставка)</span>
                <strong style={{ fontSize: '1rem', color: 'var(--text-main)' }}>{myProfile.salary ? `${myProfile.salary.toLocaleString()} руб.` : 'Не указана'}</strong>
              </div>
              <div>
                <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Статус</span>
                <span style={{
                  display: 'inline-block',
                  padding: '0.25rem 0.5rem',
                  borderRadius: '4px',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  backgroundColor: 'var(--status-success-bg)',
                  color: 'var(--status-success)',
                  marginTop: '0.25rem'
                }}>
                  {myProfile.status}
                </span>
              </div>
              <div>
                <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Дата приема на работу</span>
                <strong style={{ fontSize: '1rem', color: 'var(--text-main)' }}>{myProfile.hireDate ? new Date(myProfile.hireDate).toLocaleDateString() : '—'}</strong>
              </div>
            </div>
          </div>

          {/* Leaves Summary */}
          <div className="glass-panel" style={{ padding: '2rem', borderRadius: 'var(--border-radius-lg)' }}>
            <h3 style={{ fontSize: '1.15rem', color: 'var(--text-main)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
              <Clock size={20} color="var(--status-success)" />
              Мои утвержденные отпуска
            </h3>

            {activeLeaves.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {activeLeaves.map(leave => (
                  <div key={leave.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius-sm)', backgroundColor: 'var(--bg-main)' }}>
                    <div>
                      <span style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-main)' }}>{leave.type}</span>
                      <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {new Date(leave.startDate).toLocaleDateString()} — {new Date(leave.endDate).toLocaleDateString()}
                      </span>
                    </div>
                    <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{leave.comments || 'Без комментария'}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', fontStyle: 'italic', margin: 0 }}>
                Нет запланированных отпусков.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
