export const UMAMI_COLLECTOR_HOST = 'https://umami.wetalentify.com';
export const UMAMI_WEBSITE_ID = 'e9e94d71-6a9b-4d0e-9d7e-a5f4e81e8e1c';
export const PUBLIC_HOSTS = ['abdessattar.dev'] as const;

/**
 * Query keys Umami 3.4.1 reads for UTM columns and attribution.
 * `ref` stays on the URL so it remains visible in the recorded query string.
 * Every other parameter is removed before the payload leaves the browser.
 */
export const ATTRIBUTION_QUERY_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'ref'] as const;

/**
 * Tracker data attributes. Search is intentionally not excluded: Umami only
 * records UTMs from the URL query string, so attribution filtering happens
 * in `prepareUmamiPayload`. Hash is excluded so table-of-contents anchors
 * do not split page paths; `article_toc_click` already records those clicks.
 */
export const UMAMI_TRACKER_DATA: Record<string, string> = {
  domains: 'abdessattar.dev',
  'do-not-track': 'true',
  'exclude-hash': 'true',
  performance: 'true',
  'before-send': 'umamiBeforeSend',
};

const PRIVATE_PREFIXES = ['/studio', '/api', '/oauth', '/auth'];
const ATTRIBUTION_QUERY_KEY_SET = new Set<string>(ATTRIBUTION_QUERY_KEYS);

export function isProductionHost(hostname: string): boolean {
  return (PUBLIC_HOSTS as readonly string[]).includes(hostname);
}

export function isPrivatePath(path: string): boolean {
  const pathname = path.startsWith('http') ? safePath(path) : relativePathname(path);
  return PRIVATE_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

/**
 * Keep an attribution query string, drop every other parameter, and remove the hash.
 * Absolute URLs stay absolute so Umami can keep parsing them with `new URL(url, base)`.
 */
export function sanitizeTrackedUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return trimmed;
  try {
    const hasScheme = /^[a-z][a-z0-9+.-]*:/i.test(trimmed);
    const url = new URL(trimmed, 'https://abdessattar.dev');
    url.username = '';
    url.password = '';
    url.hash = '';
    for (const key of new Set(url.searchParams.keys())) {
      const values = ATTRIBUTION_QUERY_KEY_SET.has(key) ? url.searchParams.getAll(key).filter(Boolean) : [];
      url.searchParams.delete(key);
      for (const value of values) url.searchParams.append(key, value);
    }
    if (hasScheme) return url.href;
    return `${url.pathname}${url.search}`;
  } catch {
    const path = trimmed.split('#')[0]?.split('?')[0] ?? '/';
    return path.startsWith('/') ? path : '/';
  }
}

/** Cancel private URLs and strip non-attribution query values before Umami sends. */
export function prepareUmamiPayload(
  payload: Record<string, unknown>,
  fallbackPath = '/',
): Record<string, unknown> | false {
  const url = typeof payload['url'] === 'string' ? payload['url'] : fallbackPath;
  if (isPrivatePath(url || '/')) return false;
  const next: Record<string, unknown> = {...payload};
  if (typeof payload['url'] === 'string') next['url'] = sanitizeTrackedUrl(payload['url']);
  if (typeof payload['referrer'] === 'string' && payload['referrer']) {
    next['referrer'] = sanitizeTrackedUrl(payload['referrer']);
  }
  return next;
}

export function shouldTrackPage(hostname: string, path: string): boolean {
  return isProductionHost(hostname) && !isPrivatePath(path);
}

function safePath(value: string): string {
  try {
    return new URL(value).pathname;
  } catch {
    return '/';
  }
}

function relativePathname(path: string): string {
  const withoutHash = path.split('#')[0] || '/';
  return withoutHash.split('?')[0] || '/';
}
