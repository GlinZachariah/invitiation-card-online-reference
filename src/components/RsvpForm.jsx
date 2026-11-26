import { useState } from 'react';
import { events, fill, rsvp } from '../content/index.js';
import { LIMITS, validateRsvp } from '../lib/validate.js';
import { readLocalRsvp, rsvpEnabled, submitRsvp, friendlyError } from '../lib/rsvp.js';

const initial = {
  name: '',
  email: '',
  attending: '',
  guests: '1',
  events: events.map((e) => e.id),
  dietary: '',
  message: '',
  website: '', // honeypot — real guests never see or fill this
};

export default function RsvpForm() {
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const [serverError, setServerError] = useState('');
  const [previous, setPrevious] = useState(() => readLocalRsvp());
  const L = rsvp.labels;

  const closed = Date.now() > new Date(rsvp.deadline).getTime();
  const attending = form.attending === 'yes';

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const toggleEvent = (id) =>
    setForm((f) => ({
      ...f,
      events: f.events.includes(id) ? f.events.filter((x) => x !== id) : [...f.events, id],
    }));

  async function onSubmit(e) {
    e.preventDefault();
    if (status === 'sending') return;
    if (form.website) {
      setStatus('sent'); // silently drop bots
      return;
    }
    const { data, errors: errs } = validateRsvp(form);
    setErrors(errs);
    if (Object.keys(errs).length) {
      document.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }
    setStatus('sending');
    setServerError('');
    try {
      await submitRsvp(data);
      setPrevious(readLocalRsvp());
      setStatus('sent');
    } catch (err) {
      setServerError(friendlyError(err));
      setStatus('error');
    }
  }

  if (closed) return <p className="rsvp-note">{rsvp.closed}</p>;

  if (status === 'sent') {
    return (
      <div className="rsvp-thanks" role="status">
        <p className="thanks-script">{rsvp.thanks.title}</p>
        <p>{form.attending === 'no' ? rsvp.thanks.no : rsvp.thanks.yes}</p>
        <button type="button" className="link-btn" onClick={() => setStatus('idle')}>
          {rsvp.thanks.update}
        </button>
      </div>
    );
  }

  const Optional = () => <span className="opt">{L.optional}</span>;

  return (
    <form className="rsvp" name="rsvp" onSubmit={onSubmit} noValidate>
      <p className="rsvp-intro">
        {rsvp.intro}
        {previous && <span className="rsvp-previous"> {fill(rsvp.previous, { name: previous.name })}</span>}
      </p>

      {!rsvpEnabled && (
        <p className="notice" role="note">{rsvp.notOpen}</p>
      )}

      <div className="field">
        <label htmlFor="rsvp-name">{L.name}</label>
        <input id="rsvp-name" name="name" autoComplete="name" maxLength={LIMITS.nameMax} value={form.name} onChange={set('name')} aria-invalid={!!errors.name} aria-describedby={errors.name ? 'err-name' : undefined} required />
        {errors.name && <p id="err-name" className="err">{errors.name}</p>}
      </div>

      <div className="field">
        <label htmlFor="rsvp-email">{L.email}</label>
        <input id="rsvp-email" name="email" type="email" autoComplete="email" inputMode="email" maxLength={LIMITS.emailMax} value={form.email} onChange={set('email')} aria-invalid={!!errors.email} aria-describedby={errors.email ? 'err-email' : undefined} required />
        {errors.email && <p id="err-email" className="err">{errors.email}</p>}
      </div>

      <fieldset className="field choice" aria-invalid={!!errors.attending}>
        <legend>{L.attending}</legend>
        <div className="pills">
          <label className={`pill ${form.attending === 'yes' ? 'on' : ''}`}>
            <input type="radio" name="attending" value="yes" checked={form.attending === 'yes'} onChange={set('attending')} />
            {L.yes}
          </label>
          <label className={`pill ${form.attending === 'no' ? 'on' : ''}`}>
            <input type="radio" name="attending" value="no" checked={form.attending === 'no'} onChange={set('attending')} />
            {L.no}
          </label>
        </div>
        {errors.attending && <p className="err">{errors.attending}</p>}
      </fieldset>

      {attending && (
        <>
          <div className="field">
            <label htmlFor="rsvp-guests">{L.party}</label>
            <select id="rsvp-guests" value={form.guests} onChange={set('guests')} aria-invalid={!!errors.guests}>
              {Array.from({ length: LIMITS.guestsMax }, (_, i) => (
                <option key={i + 1} value={i + 1}>{i + 1}</option>
              ))}
            </select>
            {errors.guests && <p className="err">{errors.guests}</p>}
          </div>

          {events.length > 0 && (
            <fieldset className="field" aria-invalid={!!errors.events}>
              <legend>{L.events}</legend>
              <div className="checks">
                {events.map((ev) => (
                  <label key={ev.id} className="check">
                    <input type="checkbox" checked={form.events.includes(ev.id)} onChange={() => toggleEvent(ev.id)} />
                    <span>{ev.name}</span>
                  </label>
                ))}
              </div>
              {errors.events && <p className="err">{errors.events}</p>}
            </fieldset>
          )}

          <div className="field">
            <label htmlFor="rsvp-diet">{L.dietary} <Optional /></label>
            <input id="rsvp-diet" maxLength={LIMITS.dietaryMax} value={form.dietary} onChange={set('dietary')} placeholder={L.dietaryPlaceholder} />
          </div>
        </>
      )}

      <div className="field">
        <label htmlFor="rsvp-msg">{L.message} <Optional /></label>
        <textarea id="rsvp-msg" rows={3} maxLength={LIMITS.messageMax} value={form.message} onChange={set('message')} />
      </div>

      {/* Honeypot: hidden from people and assistive tech, tempting for bots. */}
      <div className="hp" aria-hidden="true">
        <label htmlFor="rsvp-website">Website</label>
        <input id="rsvp-website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} />
      </div>

      {status === 'error' && <p className="err server" role="alert">{serverError}</p>}

      <button type="submit" className="btn btn-solid btn-wide" disabled={status === 'sending' || !rsvpEnabled}>
        {status === 'sending' ? L.sending : L.submit}
      </button>
    </form>
  );
}
