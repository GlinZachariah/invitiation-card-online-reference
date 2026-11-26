import { useCallback, useEffect, useRef, useState } from 'react';
import Hero from './components/Hero.jsx';
import Section from './components/Section.jsx';
import Invitation from './components/Invitation.jsx';
import Dates from './components/Dates.jsx';
import Venue from './components/Venue.jsx';
import RsvpForm from './components/RsvpForm.jsx';
import { Backdrop } from './components/Lavender.jsx';
import RoyalCrest from './components/RoyalCrest.jsx';
import { content } from './content/index.js';

/** Which component renders each section id in invite.json. */
const BODIES = { invited: Invitation, dates: Dates, venue: Venue, rsvp: RsvpForm };
const SECTIONS = content.sections.filter((s) => BODIES[s.id]);

export default function App() {
  const [open, setOpen] = useState(() => new Set(SECTIONS.filter((s) => s.open).map((s) => s.id)));
  const [navVisible, setNavVisible] = useState(false);
  const heroRef = useRef(null);
  const allOpen = open.size === SECTIONS.length;
  const { nav, footer } = content;

  // Page title & description from the content file
  useEffect(() => {
    document.title = content.page.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', content.page.description);
  }, []);

  // The section bar appears only once the invitation board has been scrolled
  // out of view (i.e. the invitation is open), and hides again above it.
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero || !('IntersectionObserver' in window)) return undefined;
    // The top 130px are excluded so the bar shows once only a sliver of the board remains.
    const io = new IntersectionObserver(([entry]) => setNavVisible(!entry.isIntersecting), {
      threshold: 0,
      rootMargin: '-130px 0px 0px 0px',
    });
    io.observe(hero);
    return () => io.disconnect();
  }, []);

  const toggle = useCallback((id) => {
    setOpen((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }, []);

  const openAndScroll = useCallback((id) => {
    if (!id) return;
    setOpen((prev) => new Set(prev).add(id));
    requestAnimationFrame(() => {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      document.getElementById(id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    });
  }, []);

  return (
    <>
      <Backdrop />
      <a className="skip" href="#rsvp" onClick={(e) => { e.preventDefault(); openAndScroll('rsvp'); }}>
        {nav.skipToRsvp}
      </a>

      <Hero ref={heroRef} onOpen={openAndScroll} />

      <nav className={`quicknav ${navVisible ? 'is-visible' : ''}`} aria-label={nav.label} aria-hidden={!navVisible} inert={!navVisible}>
        <ul>
          {SECTIONS.map((s) => (
            <li key={s.id}>
              <button type="button" className={open.has(s.id) ? 'on' : ''} onClick={() => openAndScroll(s.id)}>
                {s.title}
              </button>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="quicknav-all"
          onClick={() => setOpen(allOpen ? new Set() : new Set(SECTIONS.map((s) => s.id)))}
        >
          {allOpen ? nav.foldAll : nav.unfoldAll}
        </button>
      </nav>

      <main className="sections">
        {SECTIONS.map(({ id, title, subtitle }, i) => {
          const Body = BODIES[id];
          return (
            <Section key={id} id={id} index={i + 1} title={title} subtitle={subtitle} open={open.has(id)} onToggle={toggle}>
              <Body />
            </Section>
          );
        })}
      </main>

      <footer className="footer royal">
        <RoyalCrest />
        <p className="footer-names">{footer.names}</p>
        <p className="footer-date">{footer.date}</p>
      </footer>
    </>
  );
}
