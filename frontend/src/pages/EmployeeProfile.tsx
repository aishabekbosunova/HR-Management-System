import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useEmployee } from '../hooks/useEmployees';
import { Mail, Phone, Briefcase, Calendar, ShieldAlert, User as UserIcon } from 'lucide-react';

const EmployeeProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { data: employee, isLoading, isError } = useEmployee(Number(id));

  if (isLoading) return <div style={{ padding: '3rem', textAlign: 'center' }}>Загрузка профиля...</div>;
  if (isError || !employee) return <div style={{ padding: '3rem', color: 'var(--status-error)' }}>Ошибка загрузки профиля сотрудника.</div>;

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ color: 'var(--text-main)', fontSize: '1.75rem' }}>Профиль сотрудника</h1>
        <Link to="/employees" style={{ padding: '0.5rem 1rem', border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius-sm)', color: 'var(--text-main)', textDecoration: 'none' }}>
          Назад к списку
        </Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
        {/* Left Column - Main Info */}
        <div className="glass-panel" style={{ padding: '2rem', borderRadius: 'var(--border-radius-lg)', textAlign: 'center', height: 'fit-content' }}>
          <div style={{
            width: '120px', height: '120px', borderRadius: '50%',
            backgroundColor: 'var(--color-primary-light)', color: 'var(--color-primary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '3rem', fontWeight: 700, margin: '0 auto 1.5rem auto'
          }}>
            {employee.firstName[0]}{employee.lastName[0]}
          </div>
          
          <h2 style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>{employee.firstName} {employee.lastName}</h2>
          <p style={{ color: 'var(--color-primary)', fontWeight: 500, marginBottom: '1rem' }}>{employee.position}</p>
          
          <span style={{
            padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 600,
            backgroundColor: employee.status === 'ACTIVE' ? 'var(--status-success-bg)' : 'var(--status-warning-bg)',
            color: employee.status === 'ACTIVE' ? 'var(--status-success)' : 'var(--status-warning)',
          }}>
            {employee.status === 'ACTIVE' ? 'Активен' : employee.status === 'ON_LEAVE' ? 'В отпуске' : 'Неактивен'}
          </span>
        </div>

        {/* Right Column - Details */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Contact Info */}
          <div className="glass-panel" style={{ padding: '2rem', borderRadius: 'var(--border-radius-lg)' }}>
            <h3 style={{ fontSize: '1.125rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <UserIcon size={20} color="var(--color-primary)" />
              Контактная информация
            </h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              <div>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '0.25rem' }}>Email</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Mail size={16} color="var(--text-light)" />
                  <span>{employee.email || 'Не указан'}</span>
                </div>
              </div>
              <div>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '0.25rem' }}>Телефон</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Phone size={16} color="var(--text-light)" />
                  <span>{employee.phone || 'Не указан'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Job Info */}
          <div className="glass-panel" style={{ padding: '2rem', borderRadius: 'var(--border-radius-lg)' }}>
            <h3 style={{ fontSize: '1.125rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Briefcase size={20} color="var(--color-primary)" />
              Рабочая информация
            </h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              <div>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '0.25rem' }}>Отдел</p>
                <p>{employee.departmentName || 'Не привязан'}</p>
              </div>
              <div>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '0.25rem' }}>Дата найма</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Calendar size={16} color="var(--text-light)" />
                  <span>{employee.hireDate}</span>
                </div>
              </div>
              <div>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '0.25rem' }}>Зарплата</p>
                <p>{employee.salary ? `$${employee.salary}` : 'Не указана'}</p>
              </div>
              <div>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '0.25rem' }}>Номер контракта</p>
                <p>{employee.contractNumber || 'Нет контракта'}</p>
              </div>
            </div>
          </div>

          {/* Emergency Contact */}
          <div className="glass-panel" style={{ padding: '2rem', borderRadius: 'var(--border-radius-lg)' }}>
            <h3 style={{ fontSize: '1.125rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ShieldAlert size={20} color="var(--color-primary)" />
              Экстренный контакт
            </h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              <div>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '0.25rem' }}>Имя контакта</p>
                <p>{employee.emergencyContactName || 'Не указано'}</p>
              </div>
              <div>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '0.25rem' }}>Телефон контакта</p>
                <p>{employee.emergencyContactPhone || 'Не указан'}</p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default EmployeeProfile;
