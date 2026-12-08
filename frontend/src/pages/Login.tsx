import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, useLocation } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import axios from 'axios';
import api from '../api/axios';
import { useAuthStore } from '../store/authStore';
import type { AuthResponse, LoginRequest } from '../types/auth';

const loginSchema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters'),
  password: z.string().min(4, 'Password must be at least 4 characters'),
});

type LoginFormInputs = z.infer<typeof loginSchema>;

const Login: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormInputs>({
    resolver: zodResolver(loginSchema),
  });

  const from = location.state?.from?.pathname || '/';

  const loginMutation = useMutation({
    mutationFn: async (data: LoginRequest) => {
      const response = await api.post<AuthResponse>('/auth/login', data);
      return response.data;
    },
    onSuccess: (data) => {
      setAuth(data);
      navigate(from, { replace: true });
    },
    onError: (error: unknown) => {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        setErrorMsg('Неверный логин или пароль.');
      } else if (axios.isAxiosError(error) && !error.response) {
        setErrorMsg('Сервер недоступен. Проверьте, что backend запущен.');
      } else {
        setErrorMsg('Ошибка авторизации. Попробуйте ещё раз.');
      }
    },
  });

  const onSubmit = (data: LoginFormInputs) => {
    setErrorMsg(null);
    loginMutation.mutate(data);
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'var(--bg-main)',
      padding: '1rem'
    }}>
      <div className="glass-panel" style={{
        padding: '3rem',
        borderRadius: 'var(--border-radius-lg)',
        width: '100%',
        maxWidth: '450px',
      }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h1 style={{ color: 'var(--text-main)', marginBottom: '0.5rem' }}>С возвращением</h1>
          <p style={{ color: 'var(--text-muted)' }}>Войдите в систему HRMS для продолжения</p>
        </div>

        {errorMsg && (
          <div style={{
            padding: '1rem',
            backgroundColor: 'var(--status-error-bg)',
            color: 'var(--status-error)',
            borderRadius: 'var(--border-radius-sm)',
            marginBottom: '1.5rem',
            fontSize: '0.875rem'
          }}>
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
              Имя пользователя
            </label>
            <input
              type="text"
              {...register('username')}
              style={{
                width: '100%',
                padding: '0.75rem 1rem',
                borderRadius: 'var(--border-radius-sm)',
                border: `1px solid ${errors.username ? 'var(--status-error)' : 'var(--border-color)'}`,
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-main)',
                outline: 'none',
                transition: 'border-color var(--transition-fast)'
              }}
              placeholder="Введите имя пользователя"
            />
            {errors.username && (
              <span style={{ color: 'var(--status-error)', fontSize: '0.75rem', marginTop: '0.25rem', display: 'block' }}>
                {errors.username.message}
              </span>
            )}
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
              Пароль
            </label>
            <input
              type="password"
              {...register('password')}
              style={{
                width: '100%',
                padding: '0.75rem 1rem',
                borderRadius: 'var(--border-radius-sm)',
                border: `1px solid ${errors.password ? 'var(--status-error)' : 'var(--border-color)'}`,
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-main)',
                outline: 'none',
                transition: 'border-color var(--transition-fast)'
              }}
              placeholder="••••••••"
            />
            {errors.password && (
              <span style={{ color: 'var(--status-error)', fontSize: '0.75rem', marginTop: '0.25rem', display: 'block' }}>
                {errors.password.message}
              </span>
            )}
          </div>

          <button
            type="submit"
            disabled={loginMutation.isPending}
            style={{
              padding: '0.875rem',
              backgroundColor: 'var(--color-primary)',
              color: '#ffffff',
              border: 'none',
              borderRadius: 'var(--border-radius-md)',
              fontSize: '1rem',
              fontWeight: 600,
              cursor: loginMutation.isPending ? 'not-allowed' : 'pointer',
              opacity: loginMutation.isPending ? 0.7 : 1,
              marginTop: '0.5rem',
              transition: 'background-color var(--transition-fast)'
            }}
          >
            {loginMutation.isPending ? 'Вход...' : 'Войти'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
