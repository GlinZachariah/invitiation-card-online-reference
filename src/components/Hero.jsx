import { forwardRef } from 'react';
import { content } from '../content/index.js';
import { LavenderBouquet } from './Lavender.jsx';

/** Two interlocking gold wedding rings, one set with a diamond. */
function WeddingRings() {
  return (
    <svg className="rings" viewBox="0 0 120 72" role="img" aria-label="Wedding rings">
      <defs>
        <linearGradient id="ring-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fbe9b7" />
          <stop offset="0.4" stopColor="#e2b964" />
          <stop offset="0.7" stopColor="#a8762f" />
          <stop offset="1" stopColor="#f0d38f" />
        </linearGradient>
        <linearGradient id="gem" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#cfe6f2" />
        </linearGradient>
      </defs>
      {/* left ring, then the right ring over it … */}
      <circle cx="46" cy="44" r="21" className="ring" />
      <circle cx="46" cy="44" r="21" className="ring-shine" />
      <circle cx="74" cy="44" r="21" className="ring" />
      <circle cx="74" cy="44" r="21" className="ring-shine" />
      {/* … then a short arc of the left ring back on top, so they interlock */}
      <path d="M56.5 25.8 A21 21 0 0 1 63 31.7" className="ring" />
      {/* diamond on the right ring */}
      <g className="gem">
        <path d="M67.5 19 L70.5 14.5 L77.5 14.5 L80.5 19 L74 27 Z" fill="url(#gem)" />
        <path d="M67.5 19 H80.5 M70.5 14.5 L72.5 19 L74 27 L75.5 19 L77.5 14.5" />
      </g>
      {/* little sparkles */}
      <path className="sparkle" d="M90 12 l1.2 3 3 1.2 -3 1.2 -1.2 3 -1.2 -3 -3 -1.2 3 -1.2z" />
      <path className="sparkle small" d="M30 16 l.8 2 2 .8 -2 .8 -.8 2 -.8 -2 -2 -.8 2 -.8z" />
    </svg>
  );
}

const Hero = forwardRef(function Hero({ onOpen }, ref) {
  const { hero } = content;
  const [first, second] = hero.names;
  return (
    <header className="hero" ref={ref}>
      <div className="hero-card card-arch">
        {hero.verse?.text && (
          <figure className="verse">
            <blockquote>“{hero.verse.text}”</blockquote>
            {hero.verse.reference && <figcaption>{hero.verse.reference}</figcaption>}
          </figure>
        )}
        <div className="emblem">
          <WeddingRings />
        </div>
        <p className="eyebrow">{hero.eyebrow}</p>
        <h1 className="names">
          <span className="name">{first}</span>
          <span className="amp" aria-label="and">&amp;</span>
          <span className="name">{second}</span>
        </h1>
        <p className="hero-tagline">{hero.tagline}</p>
        <div className="hero-rule" aria-hidden="true" />
        <p className="hero-date">{hero.date}</p>
        <p className="hero-place">{hero.place}</p>
        <button type="button" className="btn btn-ghost hero-cta" onClick={() => onOpen(content.sections[0]?.id)}>
          {hero.button}
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6" /></svg>
        </button>
        <LavenderBouquet className="card-bouquet" seed={5} stems={9} />
      </div>
    </header>
  );
});

export default Hero;
