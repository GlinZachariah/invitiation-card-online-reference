/**
 * Lavender botanicals for the v2 wedding design, drawn in SVG:
 *   • LavenderSprig   – one stem of lavender (buds get smaller & paler to the tip)
 *   • LavenderBouquet – several sprigs fanned out and tied with a satin bow
 *   • LavenderDivider – small horizontal sprigs used between sections
 *   • Backdrop        – the whole page background, covered in upright lavender
 *                       (public/lavender-svg.svg) climbing like vines
 * Shapes come from a seeded random source, so they look the same every visit.
 */

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const f1 = (n) => Math.round(n * 10) / 10;

// quadratic curve helpers for a gently bending stem
const qPoint = (p0, p1, p2, t) => {
  const u = 1 - t;
  return [u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]];
};
const qAngle = (p0, p1, p2, t) => {
  const dx = 2 * (1 - t) * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]);
  const dy = 2 * (1 - t) * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]);
  return (Math.atan2(dy, dx) * 180) / Math.PI;
};

const BUD_SHADES = ['bud-1', 'bud-2', 'bud-3', 'bud-4', 'bud-5'];

/**
 * One lavender stem growing from (0,0) towards (bend, -length).
 * Coordinates are local; place it with a transform.
 */
export function LavenderSprig({ length = 160, bend = 14, seed = 1, scale = 1, leaves = true }) {
  const rand = rng(seed);
  const p0 = [0, 0];
  const p2 = [bend, -length];
  const p1 = [bend * 0.15 + (rand() - 0.5) * 10, -length * 0.55];
  const stem = `M0 0 Q${f1(p1[0])} ${f1(p1[1])} ${f1(p2[0])} ${f1(p2[1])}`;

  const buds = [];
  const nodes = Math.round(9 + length / 22);
  for (let i = 0; i < nodes; i++) {
    const t = 0.38 + (0.62 * i) / (nodes - 1); // flowers on the upper 60% of the stem
    const [x, y] = qPoint(p0, p1, p2, t);
    const a = qAngle(p0, p1, p2, t) + 90; // perpendicular to the stem
    const k = 1 - (t - 0.38) / 0.62; // 1 at the bottom of the spike, 0 at the tip
    const size = (0.55 + 0.6 * k) * scale;
    const shade = BUD_SHADES[Math.min(4, Math.floor((1 - k) * 4.6 + rand() * 0.8))];
    const per = k > 0.25 ? 3 : 2;
    for (let j = 0; j < per; j++) {
      const side = per === 3 ? j - 1 : j === 0 ? -0.6 : 0.6;
      const rot = a + side * (38 + rand() * 14);
      const off = Math.abs(side) * 3.4 * size;
      const rad = ((a - 90 + side * 90) * Math.PI) / 180;
      buds.push(
        <ellipse
          key={`${i}-${j}`}
          cx={f1(x + Math.cos(rad) * off)}
          cy={f1(y + Math.sin(rad) * off)}
          rx={f1(2.3 * size)}
          ry={f1(3.9 * size)}
          transform={`rotate(${f1(rot)} ${f1(x + Math.cos(rad) * off)} ${f1(y + Math.sin(rad) * off)})`}
          className={`bud ${shade}`}
        />,
      );
    }
  }
  // tiny tip bud
  buds.push(<ellipse key="tip" cx={f1(p2[0])} cy={f1(p2[1] - 2)} rx={f1(1.6 * scale)} ry={f1(3 * scale)} className="bud bud-5" />);

  const leafEls = [];
  if (leaves) {
    [0.12, 0.2, 0.3].forEach((t, i) => {
      const [x, y] = qPoint(p0, p1, p2, t);
      const side = i % 2 ? 1 : -1;
      const L = (28 + rand() * 14) * scale;
      const w = 3.2 * scale;
      leafEls.push(
        <path
          key={`l${i}`}
          d={`M0 0 C${f1(w)} ${f1(-L * 0.3)} ${f1(w * 0.6)} ${f1(-L * 0.75)} 0 ${f1(-L)} C${f1(-w * 0.6)} ${f1(-L * 0.75)} ${f1(-w)} ${f1(-L * 0.3)} 0 0Z`}
          transform={`translate(${f1(x)} ${f1(y)}) rotate(${f1(side * (28 + rand() * 14))})`}
          className="lav-leaf"
        />,
      );
    });
  }

  return (
    <g className="sprig">
      <path d={stem} className="lav-stem" />
      {leafEls}
      {buds}
    </g>
  );
}

/** A satin ribbon bow with two tails, centred on (0,0). */
function Bow({ scale = 1 }) {
  return (
    <g className="bow" transform={`scale(${scale})`}>
      <path d="M-2 2 C-10 18 -16 30 -22 44 L-14 42 L-10 50 C-6 34 -2 20 2 4Z" className="bow-tail" />
      <path d="M2 2 C10 16 18 28 24 40 L16 39 L13 47 C8 32 4 18 -1 4Z" className="bow-tail" />
      <path d="M0 0 C-10 -14 -30 -14 -30 -2 C-30 9 -12 8 0 0Z" className="bow-loop" />
      <path d="M0 0 C10 -14 30 -14 30 -2 C30 9 12 8 0 0Z" className="bow-loop" />
      <path d="M-24 -4 C-18 -8 -10 -6 -3 -1" className="bow-shine" />
      <path d="M24 -4 C18 -8 10 -6 3 -1" className="bow-shine" />
      <ellipse rx="5.5" ry="5" className="bow-knot" />
    </g>
  );
}

/** Several sprigs fanned out from a common base and tied with a bow. */
export function LavenderBouquet({ className = '', seed = 3, stems = 7, flip = false, bow = true }) {
  const rand = rng(seed);
  const items = [];
  for (let i = 0; i < stems; i++) {
    const f = stems === 1 ? 0 : i / (stems - 1) - 0.5; // -0.5 … 0.5
    const angle = f * 62 + (rand() - 0.5) * 6;
    const length = 150 + (1 - Math.abs(f) * 1.4) * 50 + rand() * 20;
    items.push({ angle, length, seed: seed * 17 + i, bend: f * 26 + (rand() - 0.5) * 8 });
  }
  // draw outer stems first so the centre ones sit in front
  items.sort((a, b) => Math.abs(b.angle) - Math.abs(a.angle));
  return (
    <svg className={`bouquet ${className}`} viewBox="-130 -230 260 290" aria-hidden="true" focusable="false">
      <g transform={flip ? 'scale(-1 1)' : undefined}>
        {items.map((s, i) => (
          <g key={i} transform={`rotate(${f1(s.angle)})`}>
            <LavenderSprig length={s.length} bend={s.bend} seed={s.seed} />
          </g>
        ))}
        {/* gathered stems below the bow */}
        <path d="M-6 0 L-14 46 M0 0 L-3 50 M5 0 L8 48 M9 0 L16 44" className="lav-stem gathered" />
        {bow && (
          <g transform="translate(0 4)">
            <Bow />
          </g>
        )}
      </g>
    </svg>
  );
}

/** A slim pair of sprigs lying either side of a small gold bead. */
export function LavenderDivider({ className = '' }) {
  return (
    <svg className={`lav-divider ${className}`} viewBox="-130 -22 260 44" aria-hidden="true" focusable="false">
      <g transform="translate(-10 4) rotate(-96)">
        <LavenderSprig length={108} bend={6} seed={71} scale={0.75} leaves={false} />
      </g>
      <g transform="translate(10 4) rotate(96) scale(-1 1)">
        <LavenderSprig length={108} bend={6} seed={73} scale={0.75} leaves={false} />
      </g>
      <circle r="3.4" className="bead" />
    </svg>
  );
}

/** Your lavender stem (public/lavender-svg.svg). Its cut end is at (250, 620). */
const STEM_SRC = `${import.meta.env.BASE_URL}lavender-svg.svg`;

/**
 * One repeating tile of upright lavender, leaning like vines and overlapping
 * the tile above, so the pattern covers the whole page with no gaps or seams.
 * Each stem: [x of cut end, y of cut end, size, lean in degrees].
 */
const TILE_W = 300;
const TILE_H = 470;
const STEMS = [
  [20, 470, 0.78, -12], [78, 450, 0.7, 9], [132, 470, 0.82, -4], [188, 440, 0.68, 14],
  [240, 465, 0.76, -10], [290, 455, 0.72, 6],
  [50, 230, 0.62, 16], [160, 250, 0.66, -14], [262, 225, 0.6, 11],
];

function Stem({ x, y, s, r }) {
  return (
    <image
      href={STEM_SRC}
      width="500"
      height="700"
      transform={`translate(${x} ${y}) rotate(${r}) scale(${s}) translate(-250 -620)`}
    />
  );
}

export function Backdrop() {
  // repeat every stem in the neighbouring tiles too, so stems crossing a tile
  // edge continue seamlessly into the next one
  const copies = [];
  for (const dx of [-TILE_W, 0, TILE_W]) {
    for (const dy of [0, TILE_H]) {
      STEMS.forEach(([x, y, s, r], i) => copies.push(<Stem key={`${dx}:${dy}:${i}`} x={x + dx} y={y + dy} s={s} r={r} />));
    }
  }
  return (
    <div className="backdrop" aria-hidden="true">
      <svg className="lavender-field" width="100%" height="100%" focusable="false">
        <defs>
          <pattern id="lavender-tile" width={TILE_W} height={TILE_H} patternUnits="userSpaceOnUse">
            {copies}
          </pattern>
          {/* smaller stems on phones */}
          <pattern id="lavender-tile-sm" href="#lavender-tile" patternTransform="scale(0.72)" />
        </defs>
        <rect className="field-lg" width="100%" height="100%" fill="url(#lavender-tile)" />
        <rect className="field-sm" width="100%" height="100%" fill="url(#lavender-tile-sm)" />
      </svg>
    </div>
  );
}
