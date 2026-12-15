'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import type { CreateListingPayload } from 'stencil-ui';
import { invalidateListingsCache } from '@/lib/listings-cache';

export default function NewListingPage() {
  const router = useRouter();
  const formRef = useRef<HTMLElement | null>(null);
  const [authorized, setAuthorized] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      document.cookie = 'auth_token=; path=/; max-age=0';
      router.replace('/login');
      return;
    }

    setAuthorized(true);

    import('stencil-ui/dist/components/listing-form').then((mod) => {
      mod.defineCustomElement?.();
    });
  }, [router]);

  useEffect(() => {
    const element = formRef.current;
    if (!element || !authorized) return;

    const handleListingSubmit = async (event: Event) => {
      const customEvent = event as CustomEvent<CreateListingPayload>;
      const { photoFile, ...jsonPayload } = customEvent.detail;

      const token = localStorage.getItem('auth_token');
      if (!token) {
        router.replace('/login');
        return;
      }

      setSubmitting(true);
      setErrorMessage('');

      try {
        const formData = new FormData();
        formData.append('data', JSON.stringify(jsonPayload));
        if (photoFile) {
          formData.append('photo', photoFile);
        }

        const response = await fetch('http://localhost:8080/api/listings', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        });

        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem('auth_token');
          document.cookie = 'auth_token=; path=/; max-age=0';
          router.replace('/login');
          return;
        }

        if (!response.ok) {
          const errData = await response.json().catch(() => null);
          throw new Error(errData?.message || 'Erro ao publicar anúncio.');
        }
        
        invalidateListingsCache();
        router.push('/list');
      } catch (err: unknown) {
        setErrorMessage(err instanceof Error ? err.message : 'Falha na comunicação com o servidor.');
      } finally {
        setSubmitting(false);
      }
    };

    element.addEventListener('listingSubmit', handleListingSubmit);
    return () => element.removeEventListener('listingSubmit', handleListingSubmit);
  }, [authorized, router]);

  if (!authorized) {
    return null;
  }

  return (
    <main style={{ minHeight: '100vh', background: '#f8fafc', padding: '2rem 1rem' }}>
      <div style={{ maxWidth: '760px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <div>
          <Link
            href="/list"
            style={{ color: '#2563eb', fontSize: '0.9rem', fontWeight: 600, textDecoration: 'none' }}
          >
            ← Voltar para anúncios
          </Link>
        </div>

        <listing-form ref={formRef} loading={submitting} error-message={errorMessage} />
      </div>
    </main>
  );
}