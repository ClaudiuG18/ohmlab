export const paint = [
  "#202027",
  "#924a27",
  "#e33535",
  "#ff8117",
  "#ffd32a",
  "#1e9b60",
  "#2365de",
  "#8545cd",
  "#909398",
  "#fff",
  "#d9a83b",
  "#c4c9d1",
];
export function Resistor({
  bands,
  active,
}: {
  bands: number[];
  active: number;
}) {
  const positions =
    bands.length === 4
      ? [248, 330, 415, 552]
      : bands.length === 5
        ? [248, 312, 374, 436, 552]
        : [248, 307, 365, 423, 500, 552];
  return (
    <svg aria-hidden="true" viewBox="0 0 800 205" width="100%">
      <defs>
        <linearGradient id="wire" x2="0" y2="1">
          <stop stopColor="#757889" />
          <stop offset=".25" stopColor="#fff" />
          <stop offset=".56" stopColor="#b0b4be" />
          <stop offset=".85" stopColor="#818796" />
          <stop offset="1" stopColor="#ccc" />
        </linearGradient>
        <linearGradient id="shine" x2="0" y2="1">
          {[
            "#47200055",
            "#fff1d42b",
            "#ffffff66",
            "#ffffff12",
            "#fff0",
            "#5b310212",
            "#39190166",
            "#fff3",
          ].map((c, i) => (
            <stop key={i} offset={i / 7} stopColor={c} />
          ))}
        </linearGradient>
        <linearGradient id="cap">
          <stop stopColor="#48270055" />
          <stop offset=".09" stopColor="#fff0" />
          <stop offset=".22" stopColor="#49230022" />
          <stop offset=".26" stopColor="#fff0" />
          <stop offset=".74" stopColor="#fff0" />
          <stop offset=".78" stopColor="#49230022" />
          <stop offset=".91" stopColor="#fff0" />
          <stop offset="1" stopColor="#48270055" />
        </linearGradient>
        <linearGradient id="gold">
          <stop stopColor="#ae7925" />
          <stop offset=".5" stopColor="#f4d47b" />
          <stop offset="1" stopColor="#b47e22" />
        </linearGradient>
        <path
          id="body"
          d="M183 78 Q183 26 215 26 H245 C272 26 277 40 310 40 H490 C523 40 528 26 555 26 H585 Q617 26 617 78 V92 Q617 144 585 144 H555 C528 144 523 130 490 130 H310 C277 130 272 144 245 144 H215 Q183 144 183 92Z"
        />
        <clipPath id="clip">
          <use href="#body" />
        </clipPath>
        <filter id="shadow" x="-30%" y="-50%" width="160%" height="220%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>
      <rect x="0" width="800" y="77" height="16" fill="url(#wire)" />
      <use
        href="#body"
        filter="url(#shadow)"
        y="8"
        fill="#241849"
        opacity=".22"
      />
      <use href="#body" fill="#eac893" />
      <g clipPath="url(#clip)">
        {positions.map((x, i) => (
          <rect
            key={i}
            x={x - 13}
            width="26"
            height="150"
            fill={bands[i] === 10 ? "url(#gold)" : paint[bands[i]]}
          />
        ))}
        <use href="#body" fill="url(#shine)" />
        <use href="#body" fill="url(#cap)" />
      </g>
      {positions.map((x, i) => (
        <g key={i} transform={"translate(" + x + " 179)"}>
          <path
            d={"M0 -15V" + (i === 0 || i === bands.length - 1 ? -34 : -46)}
            stroke="var(--muted)"
            strokeDasharray="3 3"
          />
          <circle
            r="14"
            fill={i === active ? "var(--accent)" : "var(--panel)"}
            stroke="var(--line)"
          />
          <text
            y="5"
            textAnchor="middle"
            fill={i === active ? "white" : "var(--muted)"}
            fontWeight="600"
            fontSize="15"
          >
            {i + 1}
          </text>
        </g>
      ))}
    </svg>
  );
}
