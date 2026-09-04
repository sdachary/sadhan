export async function fetchWithRetry(
  url: string,
  options?: RequestInit,
  { retries = 2, backoffMs = 1000 } = {}
): Promise<Response> {
  let lastError: Error | undefined;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, options);
      if (res.ok || attempt === retries) return res;
      lastError = new Error(`HTTP ${res.status}`);
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      if (attempt === retries) throw lastError;
    }
    await new Promise(r => setTimeout(r, backoffMs * 2 ** attempt));
  }
  throw lastError;
}
