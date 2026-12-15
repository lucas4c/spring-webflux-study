import type { ListingItem } from 'stencil-ui';

const LIST_CACHE_KEY = 'listings:all';
const DETAIL_CACHE_PREFIX = 'listings:detail:';
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutos

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

function readEntry<T>(key: string): T | null {
  if (typeof window === 'undefined') return null;

  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;

    const parsed: CacheEntry<T> = JSON.parse(raw);
    if (Date.now() > parsed.expiresAt) {
      sessionStorage.removeItem(key);
      return null;
    }

    return parsed.data;
  } catch {
    return null;
  }
}

function writeEntry<T>(key: string, data: T): void {
  if (typeof window === 'undefined') return;

  try {
    const entry: CacheEntry<T> = {
      data,
      expiresAt: Date.now() + CACHE_TTL_MS,
    };
    sessionStorage.setItem(key, JSON.stringify(entry));
  } catch {
    // Ignora caso o storage esteja cheio ou bloqueado
  }
}

export function getCachedListings(): ListingItem[] | null {
  return readEntry<ListingItem[]>(LIST_CACHE_KEY);
}

export function setCachedListings(listings: ListingItem[]): void {
  writeEntry(LIST_CACHE_KEY, listings);
  // Pre-popula o cache individual de cada anúncio para navegação instantânea
  for (const item of listings) {
    writeEntry(`${DETAIL_CACHE_PREFIX}${item.id}`, item);
  }
}

export function getCachedListingById(id: string | number): ListingItem | null {
  return readEntry<ListingItem>(`${DETAIL_CACHE_PREFIX}${id}`);
}

export function setCachedListingById(item: ListingItem): void {
  writeEntry(`${DETAIL_CACHE_PREFIX}${item.id}`, item);
}

export function invalidateListingsCache(): void {
  if (typeof window === 'undefined') return;

  try {
    sessionStorage.removeItem(LIST_CACHE_KEY);
    const keysToRemove: string[] = [];
    for (let i = 0; i < sessionStorage.length; i++) {
      const key = sessionStorage.key(i);
      if (key && key.startsWith(DETAIL_CACHE_PREFIX)) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach((key) => sessionStorage.removeItem(key));
  } catch {
    // Ignora falhas de acesso ao storage
  }
}