import { useMemo } from 'react';
import QRCode from 'qrcode';
import { events, formatDate, mapsUrl, qrUrl, venue } from '../content/index.js';

const PinIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
);

/** Small line icons for what a venue offers. */
const AMENITY_ICONS = {
  parking: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4" /><path d="M9.5 17V7.5h3.4a2.9 2.9 0 0 1 0 5.8H9.5" /></svg>
  ),
  ac: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5 12 6l2.5-1.5M9.5 19.5 12 18l2.5 1.5" /></svg>
  ),
  dining: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M16.5 21V3c-2 1.5-3 4-3 7.5h3" /></svg>
  ),
  accessible: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="4.5" r="1.6" /><path d="M11 7.5v6h5l2 5M11 10.5h4.5M8.2 11.3a5.2 5.2 0 1 0 7 6.6" /></svg>
  ),
};

/** A QR code drawn as one SVG path (no images, so it stays sharp and CSP-safe). */
function QrCode({ text, label }) {
  const { size, d } = useMemo(() => {
    const { modules } = QRCode.create(text, { errorCorrectionLevel: 'M' });
    let path = '';
    for (let r = 0; r < modules.size; r++) {
      for (let c = 0; c < modules.size; c++) {
        if (modules.get(r, c)) path += `M${c} ${r}h1v1h-1z`;
      }
    }
    return { size: modules.size, d: path };
  }, [text]);
  const q = 2; // quiet zone, in modules
  return (
    <svg
      className="qr"
      viewBox={`${-q} ${-q} ${size + q * 2} ${size + q * 2}`}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
    >
      <rect x={-q} y={-q} width={size + q * 2} height={size + q * 2} className="qr-bg" />
      <path d={d} className="qr-dots" />
    </svg>
  );
}

function Place({ place }) {
  const event = events.find((e) => e.id === place.event);
  const amenities = (place.amenities || []).filter((a) => AMENITY_ICONS[a]);
  const qrLabel = venue.qrLabel || 'Scan for directions';
  return (
    <article className="place">
      {event && (
        <p className="place-when">
          {event.name}
          <span aria-hidden="true"> · </span>
          <time dateTime={event.start}>{formatDate(event.start, 'time')}</time>
        </p>
      )}
      <h3>{place.name}</h3>
      <address>{place.address}</address>
      {place.description && <p className="venue-desc">{place.description}</p>}

      {amenities.length > 0 && (
        <ul className="amenities">
          {amenities.map((a) => (
            <li key={a} className="amenity">
              {AMENITY_ICONS[a]}
              {venue.amenityLabels?.[a] || a}
            </li>
          ))}
        </ul>
      )}

      <div className="place-map">
        <figure className="qr-box">
          <QrCode text={qrUrl(place)} label={`${qrLabel}: ${place.name}`} />
          <figcaption>{qrLabel}</figcaption>
        </figure>
        <a className="btn btn-solid" href={mapsUrl(place)} target="_blank" rel="noopener noreferrer">
          <PinIcon />
          {venue.mapButton || 'Open in Maps'}
        </a>
      </div>
    </article>
  );
}

export default function Venue() {
  return (
    <div className="venue">
      <div className="places">
        {(venue.places || []).map((p) => (
          <Place key={p.name} place={p} />
        ))}
      </div>
      {venue.details?.length > 0 && (
        <dl className="details">
          {venue.details.map((d) => (
            <div key={d.title} className="detail">
              <dt>{d.title}</dt>
              <dd>{d.text}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
