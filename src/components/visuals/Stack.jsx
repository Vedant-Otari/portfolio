/**
 * The architecture of a product, drawn as the layers it is made of. The CSS variable
 * `--open` takes it from one solid block (0) to every layer apart and labelled (1).
 */
const SIDE = 240;
const THICKNESS = 14;
const REACH = 200.2; // from the centre to the left and right corners
const ISO = "matrix(.866 .5 -.866 .5 0 0)";

// The outline of a plate on screen, moved down by `dy`
const outline = (dy) => {
  const at = (x, y) => `${(0.866 * (x - y)).toFixed(1)} ${(0.5 * (x + y) + dy).toFixed(1)}`;
  const r = 15;
  const k = r * 0.448; // makes the curve a quarter of a circle
  const s = SIDE;
  return [
    `M${at(r, 0)}L${at(s - r, 0)}C${at(s - k, 0)} ${at(s, k)} ${at(s, r)}`,
    `L${at(s, s - r)}C${at(s, s - k)} ${at(s - k, s)} ${at(s - r, s)}`,
    `L${at(r, s)}C${at(k, s)} ${at(0, s - k)} ${at(0, s - r)}`,
    `L${at(0, r)}C${at(0, k)} ${at(k, 0)} ${at(r, 0)}Z`,
  ].join("");
};

const times = (count, render) => Array.from({ length: count }, (_, i) => render(i));

// Engravings, drawn flat on a 240 x 240 plate.
const engravings = {
  video: (
    <>
      <rect x="34" y="44" width="172" height="152" rx="8" />
      <path d="M34 68H206M46 56h2M56 56h2M66 56h2" />
      <rect x="50" y="84" width="84" height="60" rx="4" />
      <path d="M86 104v20l16 -10z" />
      <path d="M150 88h40M150 102h40M150 116h26M50 160h140M50 174h96" />
    </>
  ),
  feed: (
    <>
      <rect x="34" y="44" width="172" height="152" rx="8" />
      <path d="M34 68H206M46 56h2M56 56h2M66 56h2" />
      <rect x="50" y="82" width="140" height="18" rx="9" />
      {times(3, (i) => (
        <g key={i}>
          <rect x={50 + i * 49} y="114" width="42" height="44" rx="4" />
          <path d={`M${50 + i * 49} 170h42M${50 + i * 49} 182h26`} />
        </g>
      ))}
    </>
  ),
  profiles: (
    <>
      <rect x="34" y="44" width="172" height="152" rx="8" />
      <path d="M34 68H206M46 56h2M56 56h2M66 56h2M88 68V196" />
      <path d="M48 88h26M48 104h26M48 120h18" />
      {[[116, 98], [168, 98], [116, 156], [168, 156]].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y - 6} r="9" />
          <path d={`M${x - 17} ${y + 22}c0 -20 34 -20 34 0`} />
        </g>
      ))}
    </>
  ),
  editor: (
    <>
      <rect x="34" y="44" width="172" height="152" rx="8" />
      <path d="M34 68H206M46 56h2M56 56h2M66 56h2" />
      <circle cx="104" cy="116" r="17" />
      <path d="M70 172c0 -40 68 -40 68 0" />
      <path d="M54 96V82H68M140 82H154V96M154 168V182H140M68 182H54V168" />
      <path d="M172 88h20M172 112h20M172 136h20" />
      <circle cx="178" cy="88" r="4" /><circle cx="188" cy="112" r="4" /><circle cx="175" cy="136" r="4" />
    </>
  ),
  application: (
    <>
      <circle cx="120" cy="120" r="22" />
      <circle cx="120" cy="120" r="9" />
      {[[50, 54], [190, 54], [50, 186], [190, 186]].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <rect x={x - 17} y={y - 13} width="34" height="26" rx="4" />
          <path d={`M${x + (x < 120 ? 17 : -17)} ${y}H120V${y < 120 ? 98 : 142}`} />
        </g>
      ))}
      <path d="M34 120H98M142 120H206" />
      <circle cx="34" cy="120" r="4" />
      <circle cx="206" cy="120" r="4" />
    </>
  ),
  search: (
    <>
      <circle cx="104" cy="108" r="46" />
      <path d="M137 141L182 186" />
      <path d="M80 96h48M80 110h48M80 124h28" />
    </>
  ),
  payments: (
    <>
      <rect x="40" y="66" width="124" height="82" rx="8" />
      <path d="M40 90H164M54 128h34" />
      <path d="M164 108H196V72M196 108V148" />
      <circle cx="196" cy="62" r="10" />
      <circle cx="196" cy="158" r="10" />
    </>
  ),
  media: (
    <>
      <rect x="40" y="62" width="160" height="90" rx="6" />
      {times(5, (i) => <path key={i} d={`M${72 + i * 32} 62V152`} />)}
      <path d="M40 178H200" />
      {times(9, (i) => <path key={i} d={`M${48 + i * 18} ${178 - [6, 11, 4, 9, 13, 7, 10, 5, 8][i]}V${178 + [6, 11, 4, 9, 13, 7, 10, 5, 8][i]}`} />)}
    </>
  ),
  storage: times(3, (i) => (
    <g key={i}>
      <rect x="54" y={56 + i * 46} width="132" height="34" rx="5" />
      <path d={`M68 ${73 + i * 46}h58`} />
      <circle cx="170" cy={73 + i * 46} r="5" />
    </g>
  )),
  fulfilment: (
    <>
      <rect x="38" y="84" width="84" height="84" rx="4" />
      <path d="M38 110H122M80 84V110" />
      <rect x="146" y="98" width="62" height="44" rx="4" />
      <path d="M146 102L177 124L208 102M146 156h62M146 168h38" />
    </>
  ),
  data: (
    <>
      <rect x="38" y="46" width="164" height="148" rx="5" />
      {times(4, (i) => <path key={i} d={`M38 ${76 + i * 30}H202`} />)}
      <path d="M86 46V194M146 46V194" />
      {[[50, 61], [98, 61], [158, 61], [98, 91], [50, 121], [158, 151], [98, 181]].map(([x, y]) => (
        <path key={`${x}-${y}`} d={`M${x} ${y}h24`} strokeWidth="5" />
      ))}
    </>
  ),
};

const plateOf = (kind) => (["interface", "application", "data"].includes(kind) ? kind : "service");

function Plate({ kind, art, id }) {
  return (
    <svg viewBox="-214 -4 428 262" className={`plate plate-${plateOf(kind)}`}>
      <defs>
        <linearGradient id={`${id}-top`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" className="plate-light" />
          <stop offset=".45" className="plate-base" />
          <stop offset=".6" className="plate-light" />
          <stop offset="1" className="plate-base" />
        </linearGradient>
        <linearGradient id={`${id}-side`}>
          <stop offset=".47" className="plate-side" />
          <stop offset=".53" className="plate-shade" />
        </linearGradient>
      </defs>
      {/* The edge: the outline moved down, joined to the top at its widest points */}
      <g fill={`url(#${id}-side)`}>
        <rect x={-REACH} y={SIDE / 2} width={REACH * 2} height={THICKNESS} />
        <path d={outline(THICKNESS)} />
      </g>
      <g transform={ISO}>
        <rect width={SIDE} height={SIDE} rx="15" fill={`url(#${id}-top)`} />
        <rect x="1" y="1" width={SIDE - 2} height={SIDE - 2} rx="14" fill="none" className="plate-edge" strokeWidth="1.6" />
        <g fill="none" className="plate-line" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          {engravings[art || kind]}
        </g>
      </g>
    </svg>
  );
}

export default function Stack({ layers, id }) {
  return (
    <div className="stack-space">
      <ol className="stack" style={{ "--gaps": Math.max(layers.length - 1, 1) }}>
        {layers.map((layer, index) => (
          <li key={layer.name} className="stack-layer" style={{ "--i": index, zIndex: layers.length - index }}>
            <div aria-hidden="true" className="stack-plate">
              <Plate kind={layer.kind} art={layer.art} id={`${id}-${index}`} />
            </div>
            <div className="stack-label">
              <span className="block font-semibold">{layer.name}</span>
              <span className="block text-muted">{layer.tech}</span>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
