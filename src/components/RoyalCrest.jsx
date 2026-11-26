/** Gold filigree crest: mirrored scrolls around a small crown, set on the footer frame. */
export default function RoyalCrest() {
  const scroll = 'M0 0 C-10 -2 -20 4 -30 2 C-40 0 -44 -8 -38 -13 C-33 -17 -26 -12 -29 -7 C-31 -4 -35 -5 -35 -8 M-30 2 C-38 8 -52 8 -60 3';
  return (
    <svg className="crest" viewBox="-70 -34 140 46" aria-hidden="true" focusable="false">
      <g className="crest-lines">
        <path d={scroll} />
        <path d={scroll} transform="scale(-1 1)" />
      </g>
      {/* crown */}
      <path className="crest-crown" d="M-12 0 L-14 -16 L-7 -9 L0 -22 L7 -9 L14 -16 L12 0 Z" />
      <rect className="crest-crown" x="-13" y="0" width="26" height="4" rx="1" />
      <circle className="crest-jewel" cx="0" cy="-22" r="2.4" />
      <circle className="crest-jewel" cx="-14" cy="-16" r="1.8" />
      <circle className="crest-jewel" cx="14" cy="-16" r="1.8" />
      <circle className="crest-gem" cx="0" cy="-6" r="2.2" />
    </svg>
  );
}
