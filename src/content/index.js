/**
 * Loads src/content/invite.json and fills in its placeholders:
 *   {couple.bride.first}        → a value from the content file
 *   {date:long:mainDate}        → "Sunday 13 June 2027"
 *   {date:short:rsvp.deadline}  → "1 May 2027"
 *   {time:mainDate}             → "3:00 pm"
 * Placeholders that can only be known later (like {name} in the RSVP
 * form) are left as-is and filled with fill(text, { name }).
 */
import raw from './invite.json';

const locale = raw.locale || 'en-GB';
const timeZone = raw.timeZone || 'UTC';

const formatters = {
  long: new Intl.DateTimeFormat(locale, { timeZone, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
  short: new Intl.DateTimeFormat(locale, { timeZone, day: 'numeric', month: 'long', year: 'numeric' }),
  time: new Intl.DateTimeFormat(locale, { timeZone, hour: 'numeric', minute: '2-digit', hour12: true }),
  day: new Intl.DateTimeFormat(locale, { timeZone, day: '2-digit' }),
  month: new Intl.DateTimeFormat(locale, { timeZone, month: 'short' }),
  weekday: new Intl.DateTimeFormat(locale, { timeZone, weekday: 'long' }),
};

export function formatDate(iso, style = 'long') {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  const out = formatters[style].format(d);
  return style === 'time' ? out.toLowerCase() : out;
}

function lookup(path, source = raw) {
  return path.split('.').reduce((v, key) => (v == null ? undefined : v[key]), source);
}

const TOKEN = /\{([a-zA-Z0-9_.:]+)\}/g;

/** Replace placeholders in a string. `vars` supplies runtime values like {name}. */
export function fill(text, vars = {}, depth = 0) {
  if (typeof text !== 'string' || depth > 5) return text;
  return text.replace(TOKEN, (whole, token) => {
    if (token in vars) return String(vars[token]);
    const parts = token.split(':');
    if (parts[0] === 'date' && parts.length === 3) return formatDate(lookup(parts[2]), parts[1]);
    if (parts[0] === 'time' && parts.length === 2) return formatDate(lookup(parts[1]), 'time');
    const value = lookup(token);
    if (value == null || typeof value === 'object') {
      if (import.meta.env.DEV && depth === 0 && !RUNTIME_TOKENS.has(token)) {
        console.warn(`[invite.json] unknown placeholder {${token}}`);
      }
      return whole;
    }
    return fill(String(value), vars, depth + 1);
  });
}
const RUNTIME_TOKENS = new Set(['name']);

function deepFill(value) {
  if (typeof value === 'string') return fill(value);
  if (Array.isArray(value)) return value.map(deepFill);
  if (value && typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) if (!k.startsWith('$')) out[k] = deepFill(v);
    return out;
  }
  return value;
}

/** The content with every static placeholder already filled in. */
export const content = deepFill(raw);

export const { mainDate, events, venue, rsvp } = content;

/**
 * Make a pasted link safe to use: add https:// when it was left off
 * (otherwise the browser treats "google.com/maps…" as a page on this site),
 * and only allow ordinary web links.
 */
export function externalUrl(link) {
  const raw = String(link || '').trim();
  if (!raw) return '';
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw.replace(/^\/+/, '')}`;
  try {
    const url = new URL(withScheme);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : '';
  } catch {
    return '';
  }
}

/** Google Maps search link for a place (exact pin if lat/lng are set). */
function searchUrl(place) {
  const m = place.map || {};
  const q = m.lat != null && m.lng != null ? `${m.lat},${m.lng}` : `${place.name}, ${place.address}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q).replace(/%20/g, "+")}`;
}

/** Link that opens a venue in Google Maps (custom link, exact pin, or search). */
export function mapsUrl(place) {
  return externalUrl(place.map?.url) || searchUrl(place);
}

/** What a venue's QR code points to: map.qr, else a short pin/search link. */
export function qrUrl(place) {
  return externalUrl(place.map?.qr) || searchUrl(place);
}
