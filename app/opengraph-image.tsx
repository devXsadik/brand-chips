import { ogCard, OG_SIZE } from '@/lib/og';

export const alt = 'CRUNCHO potato chips: crunch in every colour';
export const size = OG_SIZE;
export const contentType = 'image/png';

export const revalidate = 86400;

export default function Image() {
  return ogCard({
    eyebrow: 'Premium potato chips',
    title: 'Crunch in every colour',
    subtitle: 'Seven bold flavours, delivered across Bangladesh.',
    colors: { bgFrom: '#e39b00', bgTo: '#ffe36e', ring: '#fff3b0', accent: '#c8102e' },
    packetLabel: '7 flavours',
  });
}
