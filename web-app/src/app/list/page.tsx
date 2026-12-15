'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import type { ListingItem } from 'stencil-ui';
import { getCachedListings, setCachedListings } from '@/lib/listings-cache';

type ListingListElement = HTMLElement & {
  listings?: ListingItem[];
  loading?: boolean;
};

export default function ListPage() {
  const router = useRouter();
  const listRef = useRef<ListingListElement | null>(null);

  const [authorized, setAuthorized] = useState(false);
  const [listings, setListings] = useState<ListingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [warningMessage, setWarningMessage] = useState('');

  const handleLogout = useCallback(() => {
    localStorage.removeItem('auth_token');
    document.cookie = 'auth_token=; path=/; max-age=0';
    router.replace('/login');
  }, [router]);

  const loadListings = useCallback(
    async (token: string, forceRefresh = false) => {
      setWarningMessage('');

      if (!forceRefresh) {
        const cached = getCachedListings();
        if (cached) {
          setListings(cached);
          setLoading(false);
          return;
        }
      }

      setLoading(true);
      try {
        const res = await fetch('http://localhost:8080/api/listings', {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.status === 401 || res.status === 403) {
          handleLogout();
          return;
        }

        if (res.status === 429) {
          setWarningMessage('Muitas requisições em sequência. Aguarde alguns segundos antes de atualizar novamente.');
          return;
        }

        if (!res.ok) {
          throw new Error('Erro ao carregar anúncios.');
        }

        const data: ListingItem[] = await res.json();
        setListings(data);
        setCachedListings(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    },
    [handleLogout]
  );

  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      handleLogout();
      return;
    }

    setAuthorized(true);

    Promise.all([
      import('stencil-ui/dist/components/listing-card'),
      import('stencil-ui/dist/components/listing-list'),
    ]).then(([cardMod, listMod]) => {
      cardMod.defineCustomElement?.();
      listMod.defineCustomElement?.();
    });

    loadListings(token, false);
  }, [handleLogout, loadListings]);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.listings = listings;
      listRef.current.loading = loading;
    }
  }, [listings, loading, authorized]);

  useEffect(() => {
    const element = listRef.current;
    if (!element || !authorized) return;

    const handleSelectListing = (event: Event) => {
      const customEvent = event as CustomEvent<ListingItem>;
      if (customEvent.detail?.id) {
        router.push(`/list/${customEvent.detail.id}`);
      }
    };

    element.addEventListener('listingSelect', handleSelectListing);
    return () => element.removeEventListener('listingSelect', handleSelectListing);
  }, [authorized, router]);

  if (!authorized) {
    return null;
  }

  return (
    <main style={{ minHeight: '100vh', background: '#f8fafc', padding: '2rem 1rem' }}>
      <div style={{ maxWidth: '1080px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '1.6rem', color: '#0f172a' }}>Anúncios de Veículos</h1>
            <p style={{ margin: '0.25rem 0 0', color: '#64748b', fontSize: '0.9rem' }}>
              {listings.length} {listings.length === 1 ? 'veículo disponível' : 'veículos disponíveis'}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button
              onClick={() => {
                const token = localStorage.getItem('auth_token');
                if (token) loadListings(token, true);
              }}
              disabled={loading}
              style={{
                padding: '0.6rem 1rem',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                background: '#ffffff',
                color: '#334155',
                fontWeight: 600,
                fontSize: '0.9rem',
                cursor: loading ? 'not-allowed' : 'pointer',
              }}
            >
              {loading ? 'Atualizando...' : 'Atualizar'}
            </button>

            <Link
              href="/list/new"
              style={{
                padding: '0.6rem 1.15rem',
                borderRadius: '8px',
                background: '#2563eb',
                color: '#ffffff',
                fontWeight: 600,
                fontSize: '0.9rem',
                textDecoration: 'none',
              }}
            >
              + Novo Anúncio
            </Link>

            <button
              onClick={handleLogout}
              style={{
                padding: '0.6rem 1rem',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                background: '#ffffff',
                color: '#334155',
                fontWeight: 600,
                fontSize: '0.9rem',
                cursor: 'pointer',
              }}
            >
              Sair
            </button>
          </div>
        </header>

        {warningMessage && (
          <div style={{ padding: '0.75rem 1rem', borderRadius: '8px', background: '#fffbeb', border: '1px solid #fde68a', color: '#92400e', fontSize: '0.9rem' }}>
            {warningMessage}
          </div>
        )}

        <listing-list ref={listRef} loading={loading} />
      </div>
    </main>
  );
}