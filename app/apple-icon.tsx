import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#C8102E' }}>
        <svg viewBox="0 0 24 24" width="112" height="112" fill="#fff">
          <path d="M3 13c-.3-3.5 3-7 7.6-7.2C15.7 5.6 21 8 20.8 12.4c-.2 4.6-4.7 6.8-9 6.6C6.5 18.8 3.3 16.5 3 13Z" />
        </svg>
      </div>
    ),
    size,
  );
}
