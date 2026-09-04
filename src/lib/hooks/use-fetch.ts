import useSWR from 'swr';
import { fetchWithRetry } from '@/lib/fetch';

const fetcher = (url: string) => fetchWithRetry(url).then((r) => {
  if (!r.ok) throw new Error(`${r.status}`);
  return r.json();
});

export function useFetch<T = any>(key: string | null, opts?: { revalidateOnFocus?: boolean }) {
  return useSWR<T>(key, fetcher, {
    revalidateOnFocus: true,
    revalidateOnReconnect: true,
    dedupingInterval: 5000,
    ...opts,
  });
}
