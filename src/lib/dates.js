
const stamp = (iso) => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

/** Calendar details for an event, using its "calendar" block when given. */
function details(event) {
  const c = event.calendar || {};
  return {
    title: c.title || event.name,
    description: c.description || event.note || '',
    location: c.location || event.place,
  };
}

/** Build an .ics calendar file (Apple Calendar, Outlook…) and download it. */
export function downloadIcs(event) {
  const d = details(event);
  const esc = (s) => String(s).replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n');
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//wedding-invite//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${event.id}-${stamp(event.start)}@wedding-invite`,
    `DTSTAMP:${stamp(new Date().toISOString())}`,
    `DTSTART:${stamp(event.start)}`,
    `DTEND:${stamp(event.end)}`,
    `SUMMARY:${esc(d.title)}`,
    `LOCATION:${esc(d.location)}`,
    `DESCRIPTION:${esc(d.description)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `${event.id}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Link that opens a pre-filled event in Google Calendar. */
export function googleCalendarUrl(event) {
  const d = details(event);
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: d.title,
    dates: `${stamp(event.start)}/${stamp(event.end)}`,
    details: d.description,
    location: d.location,
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}
