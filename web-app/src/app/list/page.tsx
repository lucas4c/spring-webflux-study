'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ListPage() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      document.cookie = 'auth_token=; path=/; max-age=0';
      router.replace('/login');
      return;
    }
    setAuthorized(true);
  }, [router]);

  if (!authorized) {
    return null;
  }

  return <main style={{ minHeight: '100vh', background: '#f8fafc' }} />;
}