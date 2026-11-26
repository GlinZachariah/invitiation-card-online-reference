import { events, rsvp } from '../content/index.js';

const LOCAL_KEY = 'wedding-invite:rsvp';

/** RSVPs go through Netlify Forms, which emails each reply to you. */
export const NETLIFY_FORM = 'rsvp';
const NETLIFY_ENDPOINT = '/__forms.html'; // the static form Netlify registers (public/__forms.html)

/**
 * Netlify Forms only exist on the deployed site, not on a local or ngrok
 * preview (those would accept the POST and silently drop it).
 */
const onNetlify =
  import.meta.env.PROD &&
  typeof window !== 'undefined' &&
  !/^(localhost|127\.0\.0\.1|\[::1\])$|\.ngrok(-free)?\.(app|dev|io)$/.test(window.location.hostname);

/** The form is open only on the deployed Netlify site. */
export const rsvpEnabled = onNetlify;

/**
 * Sends one reply. Netlify Forms stores it and emails it to you (one email
 * per guest).
 */
export async function submitRsvp(data) {
  const previous = readLocalRsvp();
  if (!onNetlify) throw new Error('RSVPs only work on the deployed Netlify site');
  await sendToNetlify(data, Boolean(previous));

  rememberLocally({ name: data.name, attending: data.attending, at: Date.now() });
}

/** Readable values for the notification email. */
function emailFields(data, isUpdate) {
  const names = new Map(events.map((e) => [e.id, e.name]));
  const answer = data.attending ? rsvp.labels.yes : rsvp.labels.no;
  const party = data.attending ? ` (${data.guests})` : '';
  return {
    'form-name': NETLIFY_FORM,
    subject: `${isUpdate ? 'Updated RSVP' : 'RSVP'}: ${data.name} · ${answer}${party}`,
    name: data.name,
    email: data.email,
    attending: answer,
    guests: String(data.guests),
    events: data.events.map((id) => names.get(id) || id).join(', ') || '—',
    dietary: data.dietary || '—',
    message: data.message || '—',
    update: isUpdate ? 'Yes, replaces an earlier reply from this device' : 'No',
    website: '',
  };
}

async function sendToNetlify(data, isUpdate) {
  const res = await fetch(NETLIFY_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(emailFields(data, isUpdate)).toString(),
  });
  if (!res.ok) {
    const err = new Error(`Form submission failed (${res.status})`);
    err.code = res.status >= 500 ? 'unavailable' : 'form-rejected';
    throw err;
  }
}

export function readLocalRsvp() {
  try {
    const raw = window.localStorage.getItem(LOCAL_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function rememberLocally(value) {
  try {
    window.localStorage.setItem(LOCAL_KEY, JSON.stringify(value));
  } catch {
    /* storage unavailable — fine */
  }
}

/** Turns submission errors into guest-friendly copy. */
export function friendlyError(err) {
  const code = err?.code || '';
  if (err instanceof TypeError || code.includes('unavailable') || code.includes('network')) {
    return 'You seem to be offline. Please check your connection and try again.';
  }
  return 'Something went wrong while sending your reply. Please try again.';
}
