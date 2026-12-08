import React, { useState } from 'react';
import { Bell, Palette, HardDrive } from 'lucide-react';

const Settings: React.FC = () => {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [notifications, setNotifications] = useState({
    email: true,
    browser: false,
    tasks: true,
    leaves: true,
  });

  const handleToggleNotification = (key: keyof typeof notifications) => {
    setNotifications(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ color: 'var(--text-main)', fontSize: '1.75rem', marginBottom: '0.5rem' }}>Настройки системы</h1>
        <p style={{ color: 'var(--text-muted)' }}>Управление предпочтениями интерфейса и уведомлениями</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* Theme Settings */}
        <div className="glass-panel" style={{ padding: '2rem', borderRadius: 'var(--border-radius-lg)' }}>
          <h3 style={{ fontSize: '1.15rem', color: 'var(--text-main)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
            <Palette size={20} color="var(--color-primary)" />
            Оформление интерфейса
          </h3>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span style={{ display: 'block', fontWeight: 500, color: 'var(--text-main)' }}>Цветовая тема</span>
              <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Переключение между темной и светлой темами</span>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                onClick={() => setTheme('light')}
                style={{
                  padding: '0.5rem 1rem',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--border-radius-sm)',
                  backgroundColor: theme === 'light' ? 'var(--color-primary-light)' : 'transparent',
                  color: theme === 'light' ? 'var(--color-primary)' : 'var(--text-muted)',
                  cursor: 'pointer',
                  fontWeight: 600,
                }}
              >
                Светлая
              </button>
              <button
                onClick={() => setTheme('dark')}
                style={{
                  padding: '0.5rem 1rem',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--border-radius-sm)',
                  backgroundColor: theme === 'dark' ? 'var(--color-primary-light)' : 'transparent',
                  color: theme === 'dark' ? 'var(--color-primary)' : 'var(--text-muted)',
                  cursor: 'pointer',
                  fontWeight: 600,
                }}
              >
                Темная
              </button>
            </div>
          </div>
        </div>

        {/* Notifications Settings */}
        <div className="glass-panel" style={{ padding: '2rem', borderRadius: 'var(--border-radius-lg)' }}>
          <h3 style={{ fontSize: '1.15rem', color: 'var(--text-main)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
            <Bell size={20} color="orange" />
            Настройка уведомлений
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={settingRowStyle}>
              <div>
                <span style={{ display: 'block', fontWeight: 500, color: 'var(--text-main)' }}>Email-рассылка</span>
                <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Получать важные новости компании на почту</span>
              </div>
              <input
                type="checkbox"
                checked={notifications.email}
                onChange={() => handleToggleNotification('email')}
                style={{ width: '20px', height: '20px', cursor: 'pointer' }}
              />
            </div>
            <div style={settingRowStyle}>
              <div>
                <span style={{ display: 'block', fontWeight: 500, color: 'var(--text-main)' }}>Браузерные уведомления</span>
                <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Всплывающие уведомления в реальном времени</span>
              </div>
              <input
                type="checkbox"
                checked={notifications.browser}
                onChange={() => handleToggleNotification('browser')}
                style={{ width: '20px', height: '20px', cursor: 'pointer' }}
              />
            </div>
            <div style={settingRowStyle}>
              <div>
                <span style={{ display: 'block', fontWeight: 500, color: 'var(--text-main)' }}>Уведомления о задачах</span>
                <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Получать уведомления при назначении новых задач</span>
              </div>
              <input
                type="checkbox"
                checked={notifications.tasks}
                onChange={() => handleToggleNotification('tasks')}
                style={{ width: '20px', height: '20px', cursor: 'pointer' }}
              />
            </div>
          </div>
        </div>

        {/* System Info */}
        <div className="glass-panel" style={{ padding: '2rem', borderRadius: 'var(--border-radius-lg)' }}>
          <h3 style={{ fontSize: '1.15rem', color: 'var(--text-main)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
            <HardDrive size={20} color="var(--status-success)" />
            О системе
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Версия приложения:</span>
              <strong style={{ color: 'var(--text-main)' }}>1.0.0-release</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Статус подключения к API:</span>
              <strong style={{ color: 'var(--status-success)' }}>Подключено к localhost:8080</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Технологический стек:</span>
              <span style={{ color: 'var(--text-main)' }}>Spring Boot 3, React, TypeScript, React Query, Zustand</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const settingRowStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  paddingBottom: '1rem',
  borderBottom: '1px solid var(--border-color)',
};

export default Settings;
