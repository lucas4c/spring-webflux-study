'use client';

import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import type { ListingItem } from 'stencil-ui';
import { getCachedListingById, setCachedListingById } from '@/lib/listings-cache';

type ListingDetailElement = HTMLElement & {
  listing?: ListingItem | null;
  loading?: boolean;
  errorMessage?: string;
};

function ListingDetailContent() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const detailRef = useRef<ListingDetailElement | null>(null);

  const [authorized, setAuthorized] = useState(false);
  const [listing, setListing] = useState<ListingItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const handleLogout = useCallback(() => {
    localStorage.removeItem('auth_token');
    document.cookie = 'auth_token=; path=/; max-age=0';
    router.replace('/login');
  }, [router]);

  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      handleLogout();
      return;
    }

    setAuthorized(true);

    import('stencil-ui/dist/components/listing-detail').then((mod) => {
      mod.defineCustomElement?.();
    });

    if (!params?.id) return;

    const cached = getCachedListingById(params.id);
    if (cached) {
      setListing(cached);
      setLoading(false);
      return;
    }

    setLoading(true);
    setErrorMessage('');

    fetch(`http://localhost:8080/api/listings/${params.id}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        if (res.status === 401 || res.status === 403) {
          handleLogout();
          return null;
        }
        if (res.status === 429) {
          throw new Error('Limite de requisições atingido. Aguarde alguns segundos e tente novamente.');
        }
        if (res.status === 404) {
          throw new Error('Anúncio não encontrado.');
        }
        if (!res.ok) {
          throw new Error('Erro ao carregar os detalhes do anúncio.');
        }
        return res.json();
      })
      .then((data: ListingItem | null) => {
        if (data) {
          setListing(data);
          setCachedListingById(data);
        }
      })
      .catch((err: unknown) => {
        setErrorMessage(err instanceof Error ? err.message : 'Falha na comunicação com o servidor.');
      })
      .finally(() => setLoading(false));
  }, [params?.id, handleLogout]);

  useEffect(() => {
    if (detailRef.current) {
      detailRef.current.listing = listing;
      detailRef.current.loading = loading;
      detailRef.current.errorMessage = errorMessage;
    }
  }, [listing, loading, errorMessage, authorized]);

  if (!authorized) {
    return null;
  }

  return (
    <main style={{ minHeight: '100vh', background: '#f8fafc', padding: '2rem 1rem' }}>
      <div style={{ maxWidth: '1080px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Link
            href="/list"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              color: '#2563eb',
              fontSize: '0.95rem',
              fontWeight: 600,
              textDecoration: 'none',
            }}
          >
            ← Voltar para todos os anúncios
          </Link>
        </nav>

        <listing-detail
          ref={detailRef}
          loading={loading}
          error-message={errorMessage}
        />
      </div>
    </main>
  );
}

export default function ListingDetailPage() {
  return (
    <Suspense fallback={<main style={{ minHeight: '100vh', background: '#f8fafc', padding: '2rem 1rem' }} />}>
      <ListingDetailContent />
    </Suspense>
  );
}