import {classifyClick, flushQueuedEvents, resetAnalyticsQueue, sanitizeProperties, trackEvent} from '../lib/analytics/events';
import {privateDocumentUrl} from '../lib/analytics/document-boundary';
import {isPrivatePath, isProductionHost, prepareUmamiPayload, sanitizeTrackedUrl, shouldTrackPage, UMAMI_TRACKER_DATA} from '../lib/analytics/privacy';
import {createReadingClock, markActivity, nextScrollMilestones, readingEmissions} from '../lib/analytics/reading';
import {
  analyticsWindow,
  articlesFromPages,
  normalizeActive,
  normalizeNumericStats,
  normalizeRanked,
  normalizeSeries,
  normalizeStats,
  parseAnalyticsQuery,
  publicUmamiUrl,
  readAnalyticsConfig,
} from '../lib/studio/analytics-model';

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

const missing = readAnalyticsConfig({});
assert('missing' in missing && missing.missing.includes('UMAMI_API_KEY') && missing.missing.includes('UMAMI_WEBSITE_ID'), 'Missing Umami secrets should be reported by name.');
const http = readAnalyticsConfig({UMAMI_API_KEY: 'secret', UMAMI_WEBSITE_ID: '11111111-1111-4111-8111-111111111111', UMAMI_BASE_URL: 'http://umami.example'});
assert('missing' in http && http.missing.includes('UMAMI_BASE_URL'), 'The Umami base URL must be https.');

const current = normalizeStats({
  pageviews: 100,
  visitors: 40,
  visits: 50,
  bounces: 25,
  totaltime: 5000,
  comparison: {pageviews: 50, visitors: 20, visits: 25, bounces: 5, totaltime: 1000},
});
assert(current?.pageviews.change === 100, 'Current Umami stats should compare with the previous period.');
assert(current?.bounceRate.value === 0.5, 'Bounce rate is bounces divided by visits.');
assert(current?.duration.value === 100, 'Average duration is total time divided by visits.');

const legacy = normalizeStats({
  pageviews: {value: 10, prev: 0},
  visitors: {value: 4, prev: 4},
  visits: {value: 8, prev: 8},
  bounces: {value: 2, prev: 2},
  totaltime: {value: 80, prev: 80},
});
assert(legacy?.pageviews.change === null, 'A zero previous value should not invent a percentage.');
assert(legacy?.visitors.change === 0, 'Legacy value/prev stats should still compare.');

const series = normalizeSeries({
  pageviews: [{x: '2026-11-10 00:00:00', y: 3}],
  sessions: [{x: '2026-11-10 00:00:00', y: 2}],
}, 'day');
assert(series.length === 1 && series[0]?.pageviews === 3 && series[0]?.visits === 2, 'Pageview series should keep sessions as visits.');
assert(normalizeActive({visitors: 4}) === 4, 'Active visitors should come from the visitors field.');

const articles = articlesFromPages(
  [{label: 'https://abdessattar.dev/blog/pooled-hashmap/', pageviews: 8, visitors: 5, count: 8, share: 1}, {label: '/about', pageviews: 4, visitors: 2, count: 4, share: 0}],
  [{slug: 'pooled-hashmap', title: 'Why walking a bucket backwards can keep a metric alive'}],
  12,
);
assert(articles.length === 1 && articles[0]?.title.startsWith('Why walking') && articles[0]?.share === 8 / 12, 'Only known article paths should become articles.');
assert(!JSON.stringify(articles).includes('UMAMI_API_KEY'), 'Resolved articles should not carry credentials.');

const bad = parseAnalyticsQuery({get: (name) => name === 'range' ? 'custom' : null});
assert('error' in bad, 'A custom range without dates should fail.');
const week = analyticsWindow({range: '7d'}, Date.UTC(2026, 10, 10, 12));
assert(week.endAt - week.startAt === 7 * 86_400_000 && week.unit === 'day', 'Seven days should use daily buckets.');
const day = analyticsWindow({range: '24h'}, Date.UTC(2026, 10, 10, 12));
assert(day.unit === 'hour', 'A 24-hour range should use hourly buckets.');
assert(publicUmamiUrl('https://umami.wetalentify.com/', '11111111-1111-4111-8111-111111111111') === 'https://umami.wetalentify.com/websites/11111111-1111-4111-8111-111111111111', 'A known website id should open its Umami page.');
assert(publicUmamiUrl('https://umami.wetalentify.com', 'not-an-id') === 'https://umami.wetalentify.com', 'An unverified website id should stay on the Umami root.');

const ranked = normalizeRanked([{x: '', y: 3}, {x: 'news.ycombinator.com', y: 1}], 'activity');
assert(normalizeNumericStats({total: '0', average: '0', median: 0, max: '0', min: '0'}) === null, 'An empty numeric-stats payload is not an average of zero seconds.');
assert(normalizeNumericStats({total: '90', average: '45', median: 45, max: '60', min: '30'})?.average === 45, 'Numeric stats accept the string values this Umami build returns.');

assert(!shouldTrackPage('localhost', '/'), 'Localhost is not tracked.');
assert(!shouldTrackPage('abdessattar.dev', '/studio/analytics'), 'Studio is not tracked.');
assert(shouldTrackPage('abdessattar.dev', '/blog/pooled-hashmap'), 'Public articles are tracked.');
assert(isPrivatePath('/api/studio/analytics') && isProductionHost('abdessattar.dev'), 'Private APIs stay private on the production host.');
assert(isPrivatePath('/studio#draft') && isPrivatePath('/auth/callback?code=secret#token'), 'A hash or query string does not make a private path public.');
assert(!isPrivatePath('/blog/pooled-hashmap#mechanism'), 'An article anchor is still a public path.');
assert(UMAMI_TRACKER_DATA['exclude-hash'] === 'true', 'Umami should drop hash fragments before recording a path.');
assert(UMAMI_TRACKER_DATA['do-not-track'] === 'true' && UMAMI_TRACKER_DATA['before-send'] === 'umamiBeforeSend', 'Do-not-track and the payload filter stay enabled.');
assert(!('exclude-search' in UMAMI_TRACKER_DATA), 'Excluding every search parameter would also drop attribution.');

const landing = sanitizeTrackedUrl('https://abdessattar.dev/?utm_source=test-source.com&token=secret&utm_medium=email#hero');
assert(landing === 'https://abdessattar.dev/?utm_source=test-source.com&utm_medium=email', 'Attribution parameters stay on the URL and other query values and hashes do not.');
const articleUrl = sanitizeTrackedUrl('/blog/pooled-hashmap?utm_campaign=launch&utm_content=toc&utm_term=jvm&ref=newsletter&email=person@example.com#mechanism');
assert(articleUrl === '/blog/pooled-hashmap?utm_campaign=launch&utm_content=toc&utm_term=jvm&ref=newsletter', 'Article URLs keep the attribution allowlist and lose the anchor.');
assert(sanitizeTrackedUrl('https://abdessattar.dev/blog/pooled-hashmap#mechanism') === 'https://abdessattar.dev/blog/pooled-hashmap', 'A hash-only article URL collapses to the article path.');
assert(sanitizeTrackedUrl('/blog/pooled-hashmap?token=secret') === '/blog/pooled-hashmap', 'A URL with only sensitive parameters has an empty query string.');
assert(sanitizeTrackedUrl('/blog/post?utm_source=first&utm_source=second&token=x') === '/blog/post?utm_source=first&utm_source=second', 'Repeated attribution keys stay intact and are not duplicated.');

const original = {url: 'https://abdessattar.dev/blog/pooled-hashmap?utm_source=hn&session=abc#read', referrer: '/?token=secret&ref=home#top', title: 'Note'};
const prepared = prepareUmamiPayload(original, '/studio');
assert(prepared !== false && prepared['url'] === 'https://abdessattar.dev/blog/pooled-hashmap?utm_source=hn' && prepared['referrer'] === '/?ref=home', 'The collector payload keeps attribution on the URL and referrer.');
assert(original['url'].includes('session=abc'), 'Payload filtering does not rewrite the object Umami still holds.');
assert(prepareUmamiPayload({url: 'https://abdessattar.dev/studio/analytics?utm_source=x'}) === false, 'Studio URLs are not collected.');
assert(prepareUmamiPayload({url: '/studio#draft'}) === false, 'A private path with a hash is still dropped.');
assert(prepareUmamiPayload({url: 'https://abdessattar.dev/api/auth/login?return=/studio'}) === false, 'API URLs are not collected.');
assert(prepareUmamiPayload({url: 'https://abdessattar.dev/oauth/authorize'}) === false, 'OAuth URLs are not collected.');
assert(prepareUmamiPayload({url: 'https://abdessattar.dev/auth/callback?code=secret'}) === false, 'Auth URLs are not collected.');
assert(prepareUmamiPayload({}, '/studio') === false, 'A missing URL falls back to the current path and still blocks private pages.');
assert(privateDocumentUrl('https://abdessattar.dev/blog/pooled-hashmap', '/studio') === 'https://abdessattar.dev/studio', 'A public page enters Studio as its own document.');
assert(privateDocumentUrl('https://abdessattar.dev/blog/pooled-hashmap', '/api/auth/login?return=/studio') === 'https://abdessattar.dev/api/auth/login?return=/studio', 'Authentication leaves the public document.');
assert(privateDocumentUrl('https://abdessattar.dev/blog/pooled-hashmap', '/oauth/authorize') === 'https://abdessattar.dev/oauth/authorize', 'OAuth leaves the public document.');
assert(privateDocumentUrl('https://abdessattar.dev/blog/pooled-hashmap', '/blog/other-article') === null, 'Article-to-article navigation stays inside the public app.');
assert(privateDocumentUrl('https://abdessattar.dev/studio/analytics', '/studio') === null, 'Studio routes stay in the Studio document.');
assert(privateDocumentUrl('https://abdessattar.dev/blog/pooled-hashmap', 'https://github.com/abdessattar23') === null, 'External links are left to the browser.');
assert(classifyClick({href: 'https://github.com/abdessattar23', pagePath: '/', inNav: false, inArticle: false})?.name === 'github_click', 'GitHub clicks have their own event.');
assert(classifyClick({href: '/studio', pagePath: '/', inNav: true, inArticle: false}) === null, 'Studio links are not tracked.');
assert(classifyClick({href: '#mechanism', pagePath: '/blog/pooled-hashmap', inNav: false, inArticle: true})?.name === 'article_toc_click', 'Article headings are table-of-contents clicks.');
const clean = sanitizeProperties({'Bad Key': 'secret', pagePath: 'x'.repeat(200), count: 1.23456});
assert(!('Bad Key' in clean) && typeof clean['pagePath'] === 'string' && clean['pagePath'].length <= 80 && clean['count'] === 1.235, 'Event properties are limited and unnamed keys are dropped.');

let clock = readingEmissions(markActivity(createReadingClock(0), 0), 0, true, true).clock;
const first = readingEmissions(clock, 20_000, true, true);
assert(first.deltaSeconds === 20 && first.checkpoints.includes(15), 'Twenty visible seconds emit the 15 second checkpoint and one delta.');
const hidden = readingEmissions(first.clock, 20_000, false, true);
const later = readingEmissions(hidden.clock, 80_000, false, true);
assert(hidden.deltaSeconds === 0 && later.deltaSeconds === 0, 'Background time after a flush does not add more engaged time.');
const started = readingEmissions(markActivity(createReadingClock(0), 0), 0, true, true).clock;
const idled = readingEmissions(started, 90_000, true, true);
assert(idled.deltaSeconds === 75, 'Idle time beyond the timeout is excluded.');
assert(nextScrollMilestones([], 50).join(',') === '25,50', 'Scroll milestones fire once up to the current depth.');
assert(nextScrollMilestones([25, 50], 100).join(',') === '75,90,100', 'Earlier scroll milestones are not repeated.');

const calls: Array<{name: string; data?: Record<string, string | number>}> = [];
const previousWindow = globalThis.window;
globalThis.window = {
  location: {hostname: 'abdessattar.dev', pathname: '/blog/pooled-hashmap'},
  setInterval: () => 1,
  clearInterval: () => undefined,
} as unknown as Window & typeof globalThis;
try {
  resetAnalyticsQueue();
  trackEvent('article_opened', {articleSlug: 'pooled-hashmap', viewId: 'view-1', pagePath: '/blog/pooled-hashmap'});
  trackEvent('article_opened', {articleSlug: 'pooled-hashmap', viewId: 'view-1', pagePath: ` ${'x'.repeat(120)} `});
  const beforeTracker = calls.length;
  assert(beforeTracker === 0, 'Events fired before the tracker script loads are not dropped on the floor.');
  globalThis.window.umami = {track: (name, data) => calls.push({name, ...(data ? {data} : {})})};
  flushQueuedEvents();
  const flushed = calls.length;
  assert(flushed === 2 && calls[0]?.name === 'article_opened' && calls[0]?.data?.['viewId'] === 'view-1', 'Queued events flush once the tracker is ready.');
  assert(calls[1]?.data?.['pagePath'] === 'x'.repeat(80), 'Queued event properties are sanitized before they are stored.');
  flushQueuedEvents();
  trackEvent('article_scroll_depth', {percent: 25});
  const afterLive = calls.length;
  assert(afterLive === 3 && calls[2]?.name === 'article_scroll_depth', 'A live tracker sends the new event without replaying the queue.');
  globalThis.window = {...globalThis.window, location: {hostname: 'abdessattar.dev', pathname: '/studio'}} as unknown as Window & typeof globalThis;
  trackEvent('article_opened', {articleSlug: 'pooled-hashmap'});
  flushQueuedEvents();
  const afterPrivate = calls.length;
  assert(afterPrivate === 3, 'Private paths do not queue or send events.');
  globalThis.window = {...globalThis.window, location: {hostname: 'localhost', pathname: '/blog/pooled-hashmap'}} as unknown as Window & typeof globalThis;
  trackEvent('article_opened', {articleSlug: 'pooled-hashmap'});
  globalThis.window.umami = {track: (name, data) => calls.push({name, ...(data ? {data} : {})})};
  flushQueuedEvents();
  const afterLocal = calls.length;
  assert(afterLocal === 3, 'Local development does not queue events for a later production flush.');
} finally {
  resetAnalyticsQueue();
  globalThis.window = previousWindow;
}

console.log('Verified Umami response normalization, article matching, date windows, privacy, attribution, event queue, and reading time.');
