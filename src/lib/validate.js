import { events, rsvp } from '../content/index.js';

/** Form limits (party size is capped at 10). */
export const LIMITS = {
  nameMin: 2,
  nameMax: 80,
  emailMax: 120,
  guestsMax: Math.min(10, Math.max(1, Number(rsvp.partyMax) || 6)),
  dietaryMax: 300,
  messageMax: 600,
};

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

const clean = (s, max) => String(s ?? '').replace(CONTROL_CHARS, '').trim().slice(0, max);

/** Returns { data, errors } with the cleaned-up form values. */
export function validateRsvp(form) {
  const errors = {};
  const msg = rsvp.errors;
  const validIds = new Set(events.map((e) => e.id));

  const name = clean(form.name, LIMITS.nameMax);
  const email = clean(form.email, LIMITS.emailMax).toLowerCase();
  const attending = form.attending === 'yes' ? true : form.attending === 'no' ? false : null;
  const guests = attending ? Number.parseInt(form.guests, 10) : 0;
  const chosen = attending ? (form.events || []).filter((id) => validIds.has(id)).slice(0, 10) : [];

  if (name.length < LIMITS.nameMin) errors.name = msg.name;
  if (!EMAIL_RE.test(email)) errors.email = msg.email;
  if (attending === null) errors.attending = msg.attending;
  if (attending && (!Number.isInteger(guests) || guests < 1 || guests > LIMITS.guestsMax)) errors.guests = msg.party;
  if (attending && events.length > 0 && chosen.length === 0) errors.events = msg.events;

  return {
    errors,
    data: {
      name,
      email,
      attending: Boolean(attending),
      guests: attending ? guests : 0,
      events: chosen,
      dietary: attending ? clean(form.dietary, LIMITS.dietaryMax) : '',
      message: clean(form.message, LIMITS.messageMax),
    },
  };
}
