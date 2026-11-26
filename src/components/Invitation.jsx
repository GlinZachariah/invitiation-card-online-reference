import { content } from '../content/index.js';

/** A home address, one line per entry (blank lines are skipped). */
function Home({ lines }) {
  const list = (Array.isArray(lines) ? lines : [lines]).filter((l) => l && String(l).trim());
  if (!list.length) return null;
  return (
    <address className="fam-home">
      {list.map((line, i) => (
        <span key={i}>{line}</span>
      ))}
    </address>
  );
}

/** Parents' names, with each parent on their own line ("Mr. A &" / "Mrs. B"). */
function Parents({ names }) {
  const parts = String(names || '').split(/\s+&\s+/);
  return (
    <p className="fam-parents">
      {parts.map((part, i) => (
        <span key={i}>
          {part}
          {i < parts.length - 1 ? ' &' : ''}
        </span>
      ))}
    </p>
  );
}

/**
 * Formal invitation:
 *   groom's parents · home address
 *   request … their son
 *   GROOM
 *   — weds —
 *   BRIDE
 *   daughter of · bride's parents · home address
 */
export default function Invitation() {
  const { invitation: inv, couple } = content;
  const gf = inv.groomFamily || {};
  const bf = inv.brideFamily || {};
  return (
    <div className="invitation formal">
      <div className="family">
        <Parents names={gf.parents} />
        <Home lines={couple.groom.home} />
      </div>

      {gf.request && <p className="inv-request">{gf.request}</p>}

      <p className="inv-person">{couple.groom.full}</p>

      <div className="weds" role="separator" aria-label={inv.weds}>
        <span aria-hidden="true">{inv.weds}</span>
      </div>

      <p className="inv-person">{couple.bride.full}</p>

      <div className="family">
        {bf.relation && <p className="fam-relation">{bf.relation}</p>}
        <Parents names={bf.parents} />
        <Home lines={couple.bride.home} />
      </div>

      <div className="inv-rule" aria-hidden="true" />

      <p className="inv-when">
        {inv.when}
        <br />
        {inv.where}
      </p>
      {inv.closing && <p className="inv-closing">{inv.closing}</p>}
      {inv.signOff && <p className="inv-signoff">{inv.signOff}</p>}
    </div>
  );
}
