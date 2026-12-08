import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { LayoutDashboard, Users, CalendarDays, ClipboardList, Briefcase, Settings, Clock, Network, CalendarRange } from 'lucide-react';
import type { Role } from '../../types/auth';

interface NavItem {
  name: string;
  path: string;
  icon: React.ReactNode;
  roles: Role[];
}

const navItems: NavItem[] = [
  { name: 'Дашборд', path: '/', icon: <LayoutDashboard size={20} />, roles: ['ADMIN', 'HR', 'MANAGER', 'EMPLOYEE'] },
  { name: 'Сотрудники', path: '/employees', icon: <Users size={20} />, roles: ['ADMIN', 'HR', 'MANAGER'] },
  { name: 'Мой профиль', path: '/profile', icon: <Users size={20} />, roles: ['EMPLOYEE'] },
  { name: 'Отпуска', path: '/leaves', icon: <CalendarDays size={20} />, roles: ['ADMIN', 'HR', 'MANAGER', 'EMPLOYEE'] },
  { name: 'Учет времени', path: '/attendance', icon: <Clock size={20} />, roles: ['ADMIN', 'HR', 'MANAGER', 'EMPLOYEE'] },
  { name: 'Смены', path: '/shifts', icon: <CalendarRange size={20} />, roles: ['ADMIN', 'HR', 'MANAGER', 'EMPLOYEE'] },
  { name: 'Отделы', path: '/departments', icon: <Network size={20} />, roles: ['ADMIN', 'HR', 'MANAGER', 'EMPLOYEE'] },
  { name: 'Рекрутинг', path: '/recruiting', icon: <Briefcase size={20} />, roles: ['ADMIN', 'HR'] },
  { name: 'Задачи отделов', path: '/tasks', icon: <ClipboardList size={20} />, roles: ['ADMIN', 'MANAGER'] },
  { name: 'Настройки', path: '/settings', icon: <Settings size={20} />, roles: ['ADMIN'] },
];

const Sidebar: React.FC = () => {
  const { user } = useAuthStore();

  if (!user) return null;

  const filteredNavItems = navItems.filter(item => item.roles.includes(user.role));

  return (
    <aside style={{
      width: '260px',
      backgroundColor: 'var(--bg-surface)',
      borderRight: '1px solid var(--border-color)',
      height: '100vh',
      position: 'fixed',
      left: 0,
      top: 0,
      display: 'flex',
      flexDirection: 'column'
    }}>
      <div style={{
        padding: '1.5rem',
        borderBottom: '1px solid var(--border-color)',
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem'
      }}>
        <div style={{
          width: '32px',
          height: '32px',
          backgroundColor: 'var(--color-primary)',
          borderRadius: '8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          fontWeight: 'bold',
          fontSize: '1.2rem'
        }}>
          H
        </div>
        <span style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-main)', letterSpacing: '-0.02em' }}>
          HRMS
        </span>
      </div>

      <nav style={{ padding: '1rem', flex: 1, display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
        {filteredNavItems.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.75rem 1rem',
              borderRadius: 'var(--border-radius-sm)',
              color: isActive ? 'var(--color-primary)' : 'var(--text-muted)',
              backgroundColor: isActive ? 'var(--color-primary-light)' : 'transparent',
              textDecoration: 'none',
              fontWeight: isActive ? 600 : 500,
              transition: 'all var(--transition-fast)'
            })}
          >
            {item.icon}
            {item.name}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
