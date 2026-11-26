import { useEffect, useState } from 'react';
import { content, events, formatDate, mainDate } from '../content/index.js';
import { downloadIcs, googleCalendarUrl } from '../lib/dates.js';

function useCountdown(target) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(id);
  }, []);
  const diff = Math.max(0, new Date(target).getTime() - now);
  return {
    done: diff === 0,
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor((diff / 3_600_000) % 24),
    minutes: Math.floor((diff / 60_000) % 60),
  };
}

const CalendarIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2" /><path d="M3.5 10h17M8 3v4M16 3v4" /></svg>
);

export default function Dates() {
  const c = useCountdown(mainDate);
  const t = content.dates;
  return (
    <div className="dates">
      <div className="countdown" role="timer" aria-live="off">
        {c.done ? (
          <p className="countdown-done">{t.countdown.done}</p>
        ) : (
          <>
            <div><strong>{c.days}</strong><span>{t.countdown.days}</span></div>
            <div><strong>{c.hours}</strong><span>{t.countdown.hours}</span></div>
            <div><strong>{c.minutes}</strong><span>{t.countdown.minutes}</span></div>
          </>
        )}
      </div>

      <ol className="timeline">
        {events.map((e) => (
          <li key={e.id} className="event">
            <div className="event-date" aria-hidden="true">
              <span className="event-day">{formatDate(e.start, 'day')}</span>
              <span className="event-month">{formatDate(e.start, 'month')}</span>
            </div>
            <div className="event-info">
              <h3>{e.name}</h3>
              <p className="event-meta">
                {formatDate(e.start, 'weekday')} · {formatDate(e.start, 'time')} – {formatDate(e.end, 'time')}
              </p>
              <p className="event-place">{e.place}</p>
              {e.note && <p className="event-note">{e.note}</p>}
              <div className="event-actions">
                <button type="button" className="link-btn" onClick={() => downloadIcs(e)} aria-label={t.addToCalendar}>
                  <CalendarIcon />
                  <span className="lbl-full">{t.addToCalendar}</span>
                  <span className="lbl-short" aria-hidden="true">{t.addToCalendarShort || 'Calendar'}</span>
                </button>
                <a className="link-btn" href={googleCalendarUrl(e)} target="_blank" rel="noopener noreferrer" aria-label={t.googleCalendar}>
                  <CalendarIcon />
                  <span className="lbl-full">{t.googleCalendar}</span>
                  <span className="lbl-short" aria-hidden="true">{t.googleCalendarShort || 'Google'}</span>
                </a>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
