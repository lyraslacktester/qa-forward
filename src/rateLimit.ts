const REQUESTS_PER_MINUTE = 100;
const WINDOW_MS = 60_000;

const windows = new Map<string, { count: number; resetsAt: number }>();

/**
 * Applies the public API rate limit: 100 requests per minute for each API key.
 *
 * Returns the headers to send, plus a 429 status with `Retry-After` once a key is over the limit.
 */
export function checkRateLimit(apiKey: string, now = Date.now()) {
  const current = windows.get(apiKey);
  const window = current && current.resetsAt > now ? current : { count: 0, resetsAt: now + WINDOW_MS };
  window.count += 1;
  windows.set(apiKey, window);

  const remaining = Math.max(0, REQUESTS_PER_MINUTE - window.count);
  const headers = {
    'X-RateLimit-Limit': String(REQUESTS_PER_MINUTE),
    'X-RateLimit-Remaining': String(remaining),
    'X-RateLimit-Reset': String(Math.ceil(window.resetsAt / 1000)),
  };

  if (window.count > REQUESTS_PER_MINUTE) {
    return { status: 429, headers: { ...headers, 'Retry-After': String(Math.ceil((window.resetsAt - now) / 1000)) } };
  }
  return { status: 200, headers };
}
