import { ImageResponse } from 'next/og';
import type { Flavour } from '@/data/flavours';

export const OG_SIZE = { width: 1200, height: 630 };

/** A Google Font (SIL Open Font License), subset to just the glyphs used. Null on any failure. */
async function loadGoogleFont(family: string, weight: number, text: string): Promise<ArrayBuffer | null> {
  try {
    const css = await fetch(
      `https://fonts.googleapis.com/css2?family=${family}:wght@${weight}&text=${encodeURIComponent(text)}`,
      { signal: AbortSignal.timeout(4000) },
    ).then((r) => (r.ok ? r.text() : ''));
    const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
    if (!url) return null;
    const res = await fetch(url, { signal: AbortSignal.timeout(4000) });
    return res.ok ? await res.arrayBuffer() : null;
  } catch {
    return null;
  }
}

type Card = {
  eyebrow: string;
  title: string;
  subtitle: string;
  price?: string;
  colors: Pick<Flavour['colors'], 'bgFrom' | 'bgTo' | 'ring' | 'accent'>;
  packetLabel?: string;
};

/** Social share card: rings in the flavour colours, copy on the left, a simple packet on the right.
 *  Brand fonts when Google Fonts is reachable, otherwise the built-in sans-serif. */
export async function ogCard({ eyebrow, title, subtitle, price, colors, packetLabel }: Card) {
  const { bgFrom, bgTo, ring, accent } = colors;
  const label = packetLabel ?? 'Potato chips';
  const displayText = `CRUNCHO${title}${label}${price ?? ''}`.toUpperCase();
  const [anton, poppins] = await Promise.all([
    loadGoogleFont('Anton', 400, displayText),
    loadGoogleFont('Poppins', 500, `${eyebrow.toUpperCase()}${subtitle}`),
  ]);
  const branded = Boolean(anton && poppins);
  const display = branded ? 'Anton' : 'sans-serif';
  const body = branded ? 'Poppins' : 'sans-serif';

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative', background: bgFrom, color: '#fff', fontFamily: body }}>
        {[980, 760, 560, 380].map((d, i) => (
          <div
            key={d}
            style={{
              position: 'absolute',
              left: 900 - d / 2,
              top: 315 - d / 2,
              width: d,
              height: d,
              borderRadius: d,
              background: i % 2 ? bgTo : ring,
              opacity: 0.22 + i * 0.14,
            }}
          />
        ))}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(0,0,0,.32) 0%, rgba(0,0,0,0) 62%)' }} />

        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 76px', width: 700, position: 'relative' }}>
          <div style={{ display: 'flex', alignItems: 'center', fontFamily: display, fontSize: 34, letterSpacing: 4 }}>
            <div style={{ width: 40, height: 40, borderRadius: 40, background: accent, marginRight: 14 }} />
            CRUNCHO
          </div>
          <div style={{ marginTop: 44, fontSize: 18, letterSpacing: 6, textTransform: 'uppercase', opacity: 0.9 }}>{eyebrow}</div>
          <div
            style={{
              marginTop: 10,
              fontFamily: display,
              fontSize: title.length > 16 ? 84 : 104,
              lineHeight: 0.95,
              textTransform: 'uppercase',
              letterSpacing: 1,
              textShadow: '0 6px 24px rgba(0,0,0,.2)',
            }}
          >
            {title}
          </div>
          <div style={{ marginTop: 22, fontSize: 26, lineHeight: 1.4, opacity: 0.95, maxWidth: 560 }}>{subtitle}</div>
          {price && (
            <div style={{ display: 'flex', marginTop: 32 }}>
              <div style={{ background: accent, borderRadius: 999, padding: '10px 30px', fontFamily: display, fontSize: 32, letterSpacing: 1 }}>
                {price}
              </div>
            </div>
          )}
        </div>

        {/* Packet */}
        <div
          style={{
            position: 'absolute',
            left: 770,
            top: 95,
            width: 270,
            height: 440,
            borderRadius: 26,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '38px 0 44px',
            background: `linear-gradient(160deg, ${bgTo} 0%, ${bgFrom} 100%)`,
            boxShadow: '0 40px 80px rgba(0,0,0,.35)',
            transform: 'rotate(6deg)',
          }}
        >
          <div style={{ fontFamily: display, fontSize: 50, letterSpacing: 3 }}>CRUNCHO</div>
          <div style={{ width: 150, height: 150, borderRadius: 150, background: ring, opacity: 0.75 }} />
          <div style={{ fontFamily: display, fontSize: 32, textTransform: 'uppercase', textAlign: 'center', padding: '0 20px', lineHeight: 1 }}>
            {label}
          </div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: branded
        ? [
            { name: 'Anton', data: anton!, weight: 400, style: 'normal' },
            { name: 'Poppins', data: poppins!, weight: 500, style: 'normal' },
          ]
        : undefined,
    },
  );
}
