import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useCreateEmployee, useUpdateEmployee, useEmployee } from '../hooks/useEmployees';
import type { EmployeeRequest } from '../types/employee';
import axios from 'axios';
import api from '../api/axios';

interface EmployeeFormInputs {
  firstName: string;
  lastName: string;
  position: string;
  departmentId?: number | null;
  hireDate: string;
  salary?: number | null;
  phone?: string | null;
  status: 'ACTIVE' | 'INACTIVE' | 'ON_LEAVE';
  // Поля для создания учетной записи
  createUser?: boolean;
  username?: string;
  email?: string;
  password?: string;
  userRole?: 'ADMIN' | 'HR_MANAGER' | 'MANAGER' | 'EMPLOYEE';
}

const EmployeeForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEditMode = !!id;
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const { data: employeeData, isLoading: isFetching } = useEmployee(isEditMode ? Number(id) : 0);
  const createMutation = useCreateEmployee();
  const updateMutation = useUpdateEmployee();

  const [registerChecked, setRegisterChecked] = useState(false);
  const [registerError, setRegisterError] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const { register, handleSubmit, reset, watch } = useForm<EmployeeFormInputs>({
    defaultValues: {
      status: 'ACTIVE',
      createUser: false,
    }
  });

  const watchCreateUser = watch('createUser');

  useEffect(() => {
    setRegisterChecked(!!watchCreateUser);
  }, [watchCreateUser]);

  useEffect(() => {
    if (isEditMode && employeeData) {
      reset({
        firstName: employeeData.firstName,
        lastName: employeeData.lastName,
        position: employeeData.position,
        departmentId: employeeData.departmentId || null,
        hireDate: employeeData.hireDate,
        salary: employeeData.salary || null,
        phone: employeeData.phone || null,
        status: employeeData.status,
        createUser: false,
      });
    }
  }, [isEditMode, employeeData, reset]);

  if (user?.role !== 'ADMIN' && user?.role !== 'HR') {
    return (
      <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--status-error)' }}>
        У вас нет прав для доступа к этой странице.
      </div>
    );
  }

  if (isEditMode && isFetching) {
    return <div style={{ padding: '3rem', textAlign: 'center' }}>Загрузка данных сотрудника...</div>;
  }

  const validate = (data: EmployeeFormInputs): boolean => {
    const errors: Record<string, string> = {};
    if (!data.firstName || data.firstName.length < 2) errors.firstName = 'Имя должно содержать минимум 2 символа';
    if (!data.lastName || data.lastName.length < 2) errors.lastName = 'Фамилия должна содержать минимум 2 символа';
    if (!data.position || data.position.length < 2) errors.position = 'Должность обязательна';
    if (!data.hireDate) errors.hireDate = 'Дата найма обязательна';
    if (data.createUser) {
      if (!data.username || data.username.length < 3) errors.username = 'Имя пользователя — минимум 3 символа';
      if (!data.email || !data.email.includes('@')) errors.email = 'Введите корректный email';
      if (!data.password || data.password.length < 6) errors.password = 'Пароль — минимум 6 символов';
      if (!data.userRole) errors.userRole = 'Выберите роль';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const onSubmit = async (data: EmployeeFormInputs) => {
    setRegisterError(null);
    if (!validate(data)) return;

    let registeredUserId: number | null = null;

    try {
      // 1. Если чекбокс активен — сначала создаём учётную запись пользователя
      if (!isEditMode && data.createUser) {
        const response = await api.post('/auth/register', {
          username: data.username,
          email: data.email,
          password: data.password,
          role: data.userRole,
        });
        // Бэкенд возвращает строку: "User registered successfully with ID: X"
        const responseText = typeof response.data === 'string' ? response.data : JSON.stringify(response.data);
        const match = responseText.match(/ID:\s*(\d+)/i);
        if (match) {
          registeredUserId = Number(match[1]);
        } else {
          throw new Error('Не удалось получить ID нового пользователя');
        }
      }

      // 2. Создаём или обновляем профиль сотрудника и привязываем userId
      const payload: EmployeeRequest = {
        firstName: data.firstName,
        lastName: data.lastName,
        position: data.position,
        hireDate: data.hireDate,
        status: data.status,
        salary: data.salary ? Number(data.salary) : null,
        departmentId: data.departmentId ? Number(data.departmentId) : null,
        phone: data.phone || null,
        userId: registeredUserId,
      };

      if (isEditMode) {
        updateMutation.mutate(
          { id: Number(id), data: payload },
          { onSuccess: () => navigate('/employees') }
        );
      } else {
        createMutation.mutate(payload, {
          onSuccess: () => navigate('/employees')
        });
      }
    } catch (err: unknown) {
      const data = axios.isAxiosError(err) ? err.response?.data : undefined;
      setRegisterError(
        (typeof data === 'string' && data) ||
        (data && typeof data === 'object' ? Object.values(data as Record<string, string>).join(', ') : '') ||
        (err instanceof Error ? err.message : '') ||
        'Ошибка при создании учетной записи'
      );
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ color: 'var(--text-main)', fontSize: '1.75rem', marginBottom: '0.5rem' }}>
          {isEditMode ? 'Редактировать сотрудника' : 'Добавить нового сотрудника'}
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>Заполните данные сотрудника в форме ниже</p>
      </div>

      {registerError && (
        <div style={{
          padding: '1rem',
          backgroundColor: 'var(--status-error-bg)',
          color: 'var(--status-error)',
          borderRadius: 'var(--border-radius-sm)',
          marginBottom: '1.5rem',
          fontSize: '0.875rem'
        }}>
          ⚠️ {registerError}
        </div>
      )}

      <div className="glass-panel" style={{ padding: '2rem', borderRadius: 'var(--border-radius-md)' }}>
        <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'grid', gap: '1.5rem' }}>

          {/* ──── Личные данные ──── */}
          <h3 style={sectionTitle}>👤 Личные данные</h3>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            <div>
              <label style={labelStyle}>Имя *</label>
              <input type="text" {...register('firstName')} style={inputStyle(formErrors.firstName)} placeholder="Иван" />
              {formErrors.firstName && <span style={errorStyle}>{formErrors.firstName}</span>}
            </div>
            <div>
              <label style={labelStyle}>Фамилия *</label>
              <input type="text" {...register('lastName')} style={inputStyle(formErrors.lastName)} placeholder="Иванов" />
              {formErrors.lastName && <span style={errorStyle}>{formErrors.lastName}</span>}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            <div>
              <label style={labelStyle}>Должность *</label>
              <input type="text" {...register('position')} style={inputStyle(formErrors.position)} placeholder="Разработчик" />
              {formErrors.position && <span style={errorStyle}>{formErrors.position}</span>}
            </div>
            <div>
              <label style={labelStyle}>Дата найма *</label>
              <input type="date" {...register('hireDate')} style={inputStyle(formErrors.hireDate)} />
              {formErrors.hireDate && <span style={errorStyle}>{formErrors.hireDate}</span>}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            <div>
              <label style={labelStyle}>Зарплата</label>
              <input type="number" step="0.01" {...register('salary', { valueAsNumber: true })} style={inputStyle(undefined)} placeholder="50000" />
            </div>
            <div>
              <label style={labelStyle}>Телефон</label>
              <input type="text" {...register('phone')} style={inputStyle(undefined)} placeholder="+7 (000) 000-00-00" />
            </div>
          </div>

          <div>
            <label style={labelStyle}>Статус</label>
            <select {...register('status')} style={inputStyle(undefined)}>
              <option value="ACTIVE">Активен</option>
              <option value="ON_LEAVE">В отпуске</option>
              <option value="INACTIVE">Неактивен</option>
            </select>
          </div>

          {/* ──── Создание учётной записи (только при новом сотруднике) ──── */}
          {!isEditMode && (
            <>
              <h3 style={{ ...sectionTitle, marginTop: '0.5rem' }}>🔐 Доступ к системе</h3>

              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '1rem',
                backgroundColor: 'var(--bg-main)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--border-radius-sm)',
                cursor: 'pointer'
              }}>
                <input
                  type="checkbox"
                  id="createUser"
                  {...register('createUser')}
                  style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: 'var(--color-primary)' }}
                />
                <label htmlFor="createUser" style={{ fontSize: '0.9rem', fontWeight: 500, cursor: 'pointer', userSelect: 'none' }}>
                  Создать логин и пароль для этого сотрудника
                </label>
              </div>

              {registerChecked && (
                <div style={{
                  padding: '1.5rem',
                  border: '1px solid var(--color-primary)',
                  borderRadius: 'var(--border-radius-sm)',
                  backgroundColor: 'var(--color-primary-light)',
                  display: 'grid',
                  gap: '1.25rem',
                }}>
                  <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    💡 Заполните поля ниже — сотрудник сможет использовать эти данные для входа в систему.
                  </p>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                    <div>
                      <label style={labelStyle}>Имя пользователя (login) *</label>
                      <input type="text" {...register('username')} style={inputStyle(formErrors.username)} placeholder="ivan_ivanov" />
                      {formErrors.username && <span style={errorStyle}>{formErrors.username}</span>}
                    </div>
                    <div>
                      <label style={labelStyle}>Email *</label>
                      <input type="email" {...register('email')} style={inputStyle(formErrors.email)} placeholder="ivan@company.com" />
                      {formErrors.email && <span style={errorStyle}>{formErrors.email}</span>}
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                    <div>
                      <label style={labelStyle}>Пароль *</label>
                      <input type="password" {...register('password')} style={inputStyle(formErrors.password)} placeholder="Минимум 6 символов" />
                      {formErrors.password && <span style={errorStyle}>{formErrors.password}</span>}
                    </div>
                    <div>
                      <label style={labelStyle}>Роль в системе *</label>
                      <select {...register('userRole')} style={inputStyle(formErrors.userRole)}>
                        <option value="">— Выберите роль —</option>
                        <option value="EMPLOYEE">👤 Сотрудник (Employee)</option>
                        <option value="MANAGER">🧑‍💼 Руководитель (Manager)</option>
                        <option value="HR_MANAGER">📋 HR-менеджер (HR)</option>
                        <option value="ADMIN">⚙️ Администратор (Admin)</option>
                      </select>
                      {formErrors.userRole && <span style={errorStyle}>{formErrors.userRole}</span>}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {/* Кнопки */}
          <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
            <button
              type="button"
              onClick={() => navigate('/employees')}
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: 'transparent',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--border-radius-md)',
                cursor: 'pointer',
                fontWeight: 500,
                color: 'var(--text-main)'
              }}
            >
              Отмена
            </button>
            <button
              type="submit"
              disabled={createMutation.isPending || updateMutation.isPending}
              style={{
                padding: '0.75rem 2rem',
                backgroundColor: 'var(--color-primary)',
                color: 'white',
                border: 'none',
                borderRadius: 'var(--border-radius-md)',
                cursor: createMutation.isPending || updateMutation.isPending ? 'not-allowed' : 'pointer',
                fontWeight: 600,
                opacity: createMutation.isPending || updateMutation.isPending ? 0.7 : 1,
              }}
            >
              {createMutation.isPending || updateMutation.isPending
                ? 'Сохранение...'
                : isEditMode ? 'Сохранить изменения' : 'Создать сотрудника'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const sectionTitle: React.CSSProperties = {
  margin: '0.5rem 0 0 0',
  fontSize: '1rem',
  color: 'var(--text-main)',
  borderBottom: '1px solid var(--border-color)',
  paddingBottom: '0.5rem',
  fontWeight: 600,
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  marginBottom: '0.5rem',
  fontSize: '0.875rem',
  fontWeight: 500,
  color: 'var(--text-main)',
};

const inputStyle = (error: string | undefined): React.CSSProperties => ({
  width: '100%',
  padding: '0.75rem 1rem',
  borderRadius: 'var(--border-radius-sm)',
  border: `1px solid ${error ? 'var(--status-error)' : 'var(--border-color)'}`,
  backgroundColor: 'var(--bg-main)',
  color: 'var(--text-main)',
  outline: 'none',
  fontFamily: 'inherit',
  boxSizing: 'border-box',
});

const errorStyle: React.CSSProperties = {
  color: 'var(--status-error)',
  fontSize: '0.75rem',
  marginTop: '0.25rem',
  display: 'block',
};

export default EmployeeForm;
