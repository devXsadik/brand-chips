'use client';
import { useId } from 'react';
import type { Flavour } from '@/data/flavours';
import { splitTitle } from '@/lib/text';
import { CHIP_PATH } from './ChipArt';

function crimp(top: boolean) {
  const edge = top ? 14 : 586;
  const inner = top ? 24 : 576;
  const body = top ? 66 : 534;
  const pts: string[] = [];
  for (let x = 40, i = 0; x <= 360; x += 10, i++) pts.push(`${x},${i % 2 ? inner : edge}`);
  return `M40,${body} L${pts.join(' L')} L360,${body} Z`;
}

const BODY = 'M40 62 C24 200 24 400 40 538 L360 538 C376 400 376 200 360 62 Z';

/** All 78 crimp ridges as ONE path (was 117 SVG nodes per packet). */
const RIDGES = Array.from({ length: 39 }, (_, i) => 46 + i * 8)
  .map((x) => `M${x} 28V62M${x} 538V572`)
  .join('');

/** Bag silhouette as a CSS mask, so the sheen can be an HTML layer moved by the compositor. */
const BODY_MASK = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 600' preserveAspectRatio='none'><path d='${BODY}'/></svg>`,
)}")`;
const TOP = crimp(true);
const BOTTOM = crimp(false);

const RAYS = Array.from({ length: 18 }, (_, k) => {
  const a = (k * 20 * Math.PI) / 180;
  const w = (5 * Math.PI) / 180;
  const r = 190;
  const p = (t: number) => `${(200 + Math.cos(t) * r).toFixed(1)} ${(320 + Math.sin(t) * r).toFixed(1)}`;
  return `M200 320 L${p(a - w)} L${p(a + w)} Z`;
});

/** Placeholder chip bag (2:3). Used until a real /public/packets/*.png exists. */
/** `shine`: a slow sheen sweeps across the bag (used for the active hero packet). */
export default function PacketArt({ flavour, shine = false }: { flavour: Flavour; shine?: boolean }) {
  const id = useId().replace(/:/g, '');
  const { bgFrom, bgTo, ring, accent, seasoning } = flavour.colors;
  const lines = splitTitle(flavour.name);
  const display = { fontFamily: 'var(--font-anton), Impact, sans-serif' };
  const sans = { fontFamily: 'var(--font-poppins), system-ui, sans-serif' };

  const svg = (
    <svg viewBox="0 0 400 600" className="h-full w-full" aria-hidden focusable="false">
      <defs>
        <linearGradient id={`b${id}`} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor={bgTo} />
          <stop offset="1" stopColor={bgFrom} />
        </linearGradient>
        <linearGradient id={`g${id}`} x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset=".5" stopColor="#fff" stopOpacity=".35" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`c${id}`} cx="50%" cy="45%" r="50%">
          <stop offset="0" stopColor="#FFEAA8" />
          <stop offset=".55" stopColor="#F5BB45" />
          <stop offset="1" stopColor="#C77A1A" />
        </radialGradient>
        <clipPath id={`k${id}`}>
          <path d={BODY} />
        </clipPath>
      </defs>

      <path d={TOP} fill={bgFrom} />
      <path d={TOP} fill="#000" opacity=".18" />
      <path d={BOTTOM} fill={bgFrom} />
      <path d={BOTTOM} fill="#000" opacity=".22" />
      <path d={RIDGES} stroke="#000" strokeOpacity=".16" strokeWidth="2" />

      <path d={BODY} fill={`url(#b${id})`} />
      <g clipPath={`url(#k${id})`}>
        <g fill="#fff" opacity=".1">
          {RAYS.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </g>
        <circle cx="200" cy="320" r="112" fill={ring} opacity=".5" />
        <circle cx="200" cy="320" r="86" fill={ring} opacity=".55" />
        <path d="M58 70 C46 220 46 380 58 530 L104 530 C92 380 92 220 104 70 Z" fill={`url(#g${id})`} />
        <path d="M330 62 C348 220 348 380 330 538 L380 538 L380 62 Z" fill="#000" opacity=".16" />
      </g>

      {/* chips illustration */}
      <g>
        <path d={CHIP_PATH} transform="translate(104 262) rotate(-18 60 48) scale(1.25)" fill={`url(#c${id})`} />
        <path d={CHIP_PATH} transform="translate(176 250) rotate(14 60 48) scale(1.3)" fill={`url(#c${id})`} />
        <path d={CHIP_PATH} transform="translate(140 300) rotate(-4 60 48) scale(1.45)" fill={`url(#c${id})`} />
        <g fill={seasoning} opacity=".85">
          {[[180, 346], [214, 362], [248, 340], [196, 384], [232, 392], [164, 372], [270, 370]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={i % 2 ? 2.4 : 3} />
          ))}
        </g>
      </g>

      {/* brand lockup: descriptor, straight wordmark, hairline rule with accent diamond */}
      <g textAnchor="middle">
        <text x="200" y="104" fontSize="11" fontWeight="600" letterSpacing="4.5" fill="#fff" opacity=".85" style={sans}>
          PREMIUM POTATO CHIPS
        </text>
        <text x="202" y="164" fontSize="62" letterSpacing="7" fill="#000" opacity=".16" style={display}>
          CRUNCHO
        </text>
        <text x="200" y="162" fontSize="62" letterSpacing="7" fill="#fff" style={display}>
          CRUNCHO
        </text>
        <g stroke="#fff" strokeOpacity=".7" strokeWidth="1.5">
          <line x1="118" y1="182" x2="186" y2="182" />
          <line x1="214" y1="182" x2="282" y2="182" />
        </g>
        <rect x="195" y="177" width="10" height="10" transform="rotate(45 200 182)" fill={accent} stroke="#fff" strokeWidth="1.5" />
      </g>

      {/* flavour name, matching the lockup */}
      <g style={display} textAnchor="middle" fontSize="36" letterSpacing="1.5">
        {lines.map((l, i) => {
          const y = lines.length === 1 ? 470 : 452 + i * 40;
          return (
            <g key={i}>
              <text x="200" y={y + 2} fill="#000" opacity=".18">
                {l}
              </text>
              <text x="200" y={y} fill="#fff">
                {l}
              </text>
            </g>
          );
        })}
      </g>
      <text x="200" y="522" textAnchor="middle" fontSize="10" fontWeight="600" letterSpacing="3" fill="#fff" opacity=".8" style={sans}>
        NET WT {flavour.weight.toUpperCase()}
      </text>
      <path d={BODY} fill="none" stroke="#000" strokeOpacity=".12" strokeWidth="2" />
    </svg>
  );
  if (!shine) return svg;
  // The sheen used to animate inside the SVG, which repainted the whole bag every frame.
  // As a masked HTML layer it only moves a composited texture.
  return (
    <div className="relative h-full w-full">
      {svg}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden"
        style={{ WebkitMaskImage: BODY_MASK, maskImage: BODY_MASK, WebkitMaskSize: '100% 100%', maskSize: '100% 100%' }}
      >
        <div className="packet-sheen absolute -inset-y-[7%] left-0 w-[30%] bg-[linear-gradient(90deg,transparent,rgba(255,255,255,.5),transparent)]" />
      </div>
    </div>
  );
}
