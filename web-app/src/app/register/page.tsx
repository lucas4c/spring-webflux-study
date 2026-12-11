'use client';

import { useEffect, useRef, useState } from 'react';
import type { UserRegisterPayload } from 'stencil-ui';

export default function RegisterPage() {
  const formRef = useRef<HTMLElement | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Registra os Web Components do Stencil apenas no cliente (browser)
  useEffect(() => {
    import('stencil-ui/dist/components/user-register-form').then((mod) => {
        mod.defineCustomElement?.();
    });
    }, []);

  // Escuta o evento customizado 'registerSubmit' emitido pelo Stencil
  useEffect(() => {
    const element = formRef.current;
    if (!element) return;

    const handleRegister = async (event: Event) => {
      const customEvent = event as CustomEvent<UserRegisterPayload>;
      const payload = customEvent.detail;

      setLoading(true);
      setErrorMessage('');
      setSuccessMessage('');

      try {
        const response = await fetch('http://localhost:8080/api/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => null);
          throw new Error(errData?.message || 'Erro ao cadastrar usuário.');
        }

        setSuccessMessage('Cadastro realizado com sucesso! Verifique seu e-mail.');
      } catch (err: unknown) {
        setErrorMessage(err instanceof Error ? err.message : 'Falha na comunicação com o servidor.');
      } finally {
        setLoading(false);
      }
    };

    element.addEventListener('registerSubmit', handleRegister);
    return () => element.removeEventListener('registerSubmit', handleRegister);
  }, []);

  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#f8fafc', padding: '1rem' }}>
      <user-register-form
        ref={formRef}
        loading={loading}
        error-message={errorMessage}
        success-message={successMessage}
      />
    </main>
  );
}