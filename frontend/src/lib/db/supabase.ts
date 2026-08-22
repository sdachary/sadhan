export function getSadhanToken(): string | null {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('sadhan_token');
  }
  return null;
}

export function getAuthHeader(): HeadersInit {
  const token = getSadhanToken();
  if (token) return { Authorization: `Bearer ${token}` };
  return {};
}
