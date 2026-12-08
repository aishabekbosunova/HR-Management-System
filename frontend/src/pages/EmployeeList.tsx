import React from 'react';
import { useEmployees, useDeleteEmployee } from '../hooks/useEmployees';
import { useAuthStore } from '../store/authStore';
import { Plus, Search, Edit, Trash2, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';

const EmployeeList: React.FC = () => {
  const { data: employees, isLoading, isError } = useEmployees();
  const deleteMutation = useDeleteEmployee();
  const { user } = useAuthStore();

  const canAddEmployee = user?.role === 'ADMIN' || user?.role === 'HR';

  const handleDelete = (id: number) => {
    if (window.confirm('Вы уверены, что хотите удалить этого сотрудника?')) {
      deleteMutation.mutate(id);
    }
  };

  if (isLoading) {
    return <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>Загрузка сотрудников...</div>;
  }

  if (isError) {
    return <div style={{ color: 'var(--status-error)' }}>Ошибка загрузки данных сотрудников. Убедитесь, что у вас есть доступ.</div>;
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ color: 'var(--text-main)', fontSize: '1.75rem', marginBottom: '0.5rem' }}>Сотрудники</h1>
          <p style={{ color: 'var(--text-muted)' }}>Управление персоналом компании</p>
        </div>
        
        {canAddEmployee && (
          <Link to="/employees/new" style={{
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
            transition: 'background-color var(--transition-fast)',
            textDecoration: 'none'
          }}>
            <Plus size={18} />
            Добавить сотрудника
          </Link>
        )}
      </div>

      <div className="glass-panel" style={{
        borderRadius: 'var(--border-radius-md)',
        backgroundColor: 'var(--bg-surface)',
        overflow: 'hidden'
      }}>
        <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.5rem 1rem',
            backgroundColor: 'var(--bg-main)',
            borderRadius: 'var(--border-radius-sm)',
            border: '1px solid var(--border-color)',
            width: '300px'
          }}>
            <Search size={18} color="var(--text-muted)" />
            <input 
              type="text" 
              placeholder="Поиск по имени или должности..." 
              style={{
                border: 'none',
                background: 'transparent',
                outline: 'none',
                color: 'var(--text-main)',
                width: '100%'
              }}
            />
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead style={{ backgroundColor: 'var(--bg-main)', borderBottom: '1px solid var(--border-color)' }}>
              <tr>
                <th style={{ padding: '1rem 1.5rem', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.875rem' }}>Имя</th>
                <th style={{ padding: '1rem 1.5rem', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.875rem' }}>Должность</th>
                <th style={{ padding: '1rem 1.5rem', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.875rem' }}>Отдел</th>
                <th style={{ padding: '1rem 1.5rem', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.875rem' }}>Статус</th>
                <th style={{ padding: '1rem 1.5rem', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.875rem', textAlign: 'right' }}>Действия</th>
              </tr>
            </thead>
            <tbody>
              {employees?.map((emp) => (
                <tr key={emp.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '1rem 1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <div style={{
                        width: '36px', height: '36px', borderRadius: '50%',
                        backgroundColor: 'var(--color-primary-light)',
                        color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontWeight: 600, fontSize: '0.875rem'
                      }}>
                        {emp.firstName[0]}{emp.lastName[0]}
                      </div>
                      <div>
                        <div style={{ fontWeight: 500, color: 'var(--text-main)' }}>{emp.firstName} {emp.lastName}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{emp.email || 'Нет email'}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '1rem 1.5rem', color: 'var(--text-main)' }}>{emp.position}</td>
                  <td style={{ padding: '1rem 1.5rem', color: 'var(--text-muted)' }}>{emp.departmentName || 'Не указан'}</td>
                  <td style={{ padding: '1rem 1.5rem' }}>
                    <span style={{
                      padding: '0.25rem 0.75rem',
                      borderRadius: '9999px',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      backgroundColor: emp.status === 'ACTIVE' ? 'var(--status-success-bg)' : 'var(--status-warning-bg)',
                      color: emp.status === 'ACTIVE' ? 'var(--status-success)' : 'var(--status-warning)',
                    }}>
                      {emp.status}
                    </span>
                  </td>
                  <td style={{ padding: '1rem 1.5rem', textAlign: 'right' }}>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                      <Link to={`/employees/${emp.id}`} style={{ padding: '0.5rem', color: 'var(--color-secondary)', cursor: 'pointer', display: 'inline-flex' }}>
                        <Eye size={18} />
                      </Link>
                      {canAddEmployee && (
                        <>
                          <Link to={`/employees/${emp.id}/edit`} style={{ padding: '0.5rem', color: 'var(--text-muted)', cursor: 'pointer', display: 'inline-flex' }}>
                            <Edit size={18} />
                          </Link>
                          <button 
                            onClick={() => handleDelete(emp.id)}
                            disabled={deleteMutation.isPending}
                            style={{ background: 'none', border: 'none', padding: '0.5rem', color: 'var(--status-error)', cursor: 'pointer', opacity: deleteMutation.isPending ? 0.5 : 1 }}
                            title="Удалить"
                          >
                            <Trash2 size={18} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}

              {(!employees || employees.length === 0) && (
                <tr>
                  <td colSpan={5} style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    Сотрудники не найдены
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default EmployeeList;
