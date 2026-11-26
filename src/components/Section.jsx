/** A foldable section. Fully keyboard and screen-reader accessible. */
export default function Section({ id, index, title, subtitle, open, onToggle, children }) {
  const panelId = `${id}-panel`;
  const headId = `${id}-heading`;
  return (
    <section id={id} className={`fold ${open ? 'is-open' : ''}`}>
      <h2 className="fold-heading">
        <button
          type="button"
          id={headId}
          className="fold-toggle"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => onToggle(id)}
        >
          <span className="fold-index">{String(index).padStart(2, '0')}</span>
          <span className="fold-titles">
            <span className="fold-title">{title}</span>
            {subtitle && <span className="fold-subtitle">{subtitle}</span>}
          </span>
          <span className="fold-chevron" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" /></svg>
          </span>
        </button>
      </h2>
      <div id={panelId} role="region" aria-labelledby={headId} className="fold-panel" inert={!open}>
        <div className="fold-inner">
          <div className="fold-body">
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}
