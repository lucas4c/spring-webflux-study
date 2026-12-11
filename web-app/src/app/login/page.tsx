'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import type { UserLoginPayload } from 'stencil-ui';

export default function LoginPage() {
  const router = useRouter();
  const formRef = useRef<HTMLElement | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    import('stencil-ui/dist/components/user-login-form').then((mod) => {
      mod.defineCustomElement?.();
    });
  }, []);

  useEffect(() => {
    const element = formRef.current;
    if (!element) return;

    const handleLogin = async (event: Event) => {
      const customEvent = event as CustomEvent<UserLoginPayload>;
      const payload = customEvent.detail;

      setLoading(true);
      setErrorMessage('');

      try {
        const response = await fetch('http://localhost:8080/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          if (response.status === 401 || response.status === 403) {
            throw new Error('E-mail ou senha inválidos.');
          }
          if (response.status === 429) {
            throw new Error('Muitas tentativas. Aguarde 1 minuto e tente novamente.');
          }
          throw new Error('Erro ao autenticar na plataforma.');
        }

        const data = await response.json();
        const token: string | undefined = data?.token || data?.accessToken;

        if (!token) {
          throw new Error('Token JWT não retornado pelo servidor.');
        }

        // Salva no cookie (proteção de rota no servidor) e localStorage (chamadas API)
        document.cookie = `auth_token=${token}; path=/; max-age=86400; SameSite=Lax`;
        localStorage.setItem('auth_token', token);

        router.push('/list');
      } catch (err: unknown) {
        setErrorMessage(err instanceof Error ? err.message : 'Falha na comunicação com o servidor.');
      } finally {
        setLoading(false);
      }
    };

    element.addEventListener('loginSubmit', handleLogin);
    return () => element.removeEventListener('loginSubmit', handleLogin);
  }, [router]);

  return (
    <main style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#f8fafc', padding: '1rem', gap: '1rem' }}>
      <user-login-form
        ref={formRef}
        loading={loading}
        error-message={errorMessage}
      />
      <p style={{ fontSize: '0.9rem', color: '#475569' }}>
        Ainda não tem conta?{' '}
        <Link href="/register" style={{ color: '#2563eb', fontWeight: 600, textDecoration: 'none' }}>
          Cadastre-se
        </Link>
      </p>
    </main>
  );
}