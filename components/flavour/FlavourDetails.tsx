import { AlertTriangle, Check, ShieldCheck } from 'lucide-react';
import type { Flavour } from '@/data/flavours';
import SpiceMeter from '@/components/ui/SpiceMeter';

// SAMPLE nutrition values per 100g for the demo. Not real data.
function sampleNutrition(f: Flavour) {
  const sweet = f.slug === 'sweet-chilli' || f.slug === 'smoky-bbq';
  return [
    { label: 'Energy', per100: 536, unit: 'kcal' },
    { label: 'Fat', per100: 33, unit: 'g' },
    { label: '  of which saturates', per100: 3.1, unit: 'g' },
    { label: 'Carbohydrate', per100: 53, unit: 'g' },
    { label: '  of which sugars', per100: sweet ? 4.8 : 0.9, unit: 'g' },
    { label: 'Fibre', per100: 4.2, unit: 'g' },
    { label: 'Protein', per100: 6.4, unit: 'g' },
    { label: 'Salt', per100: f.spiceLevel >= 2 ? 1.5 : 1.2, unit: 'g' },
  ];
}

const round = (n: number) => (n >= 10 ? Math.round(n) : Math.round(n * 10) / 10);

export default function FlavourDetails({ flavour }: { flavour: Flavour }) {
  const grams = parseInt(flavour.weight, 10) || 52;
  const rows = sampleNutrition(flavour);
  const allergens = flavour.allergens ?? [];

  return (
    <section aria-label="Ingredients and nutrition" className="bg-[#0c0c0c] px-4 py-20 md:px-8 md:py-28">
      <div className="mx-auto grid max-w-[1400px] gap-6 lg:grid-cols-2">
        <div className="rounded-[28px] bg-white/5 p-6 md:p-10">
          <h2 className="font-display text-4xl uppercase md:text-5xl">Ingredients</h2>
          <ul className="mt-6 flex flex-wrap gap-2">
            {flavour.ingredients.map((i) => (
              <li key={i} className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm">
                <Check size={14} className="text-accent" aria-hidden />
                {i}
              </li>
            ))}
          </ul>

          <div
            className={
              allergens.length > 0
                ? 'mt-8 flex gap-3 rounded-2xl border border-[#FFC233]/35 bg-[#FFC233]/10 p-4'
                : 'mt-8 flex gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4'
            }
          >
            {allergens.length > 0 ? (
              <AlertTriangle size={20} className="mt-0.5 shrink-0 text-[#FFC233]" aria-hidden />
            ) : (
              <ShieldCheck size={20} className="mt-0.5 shrink-0 text-[#7CF0B5]" aria-hidden />
            )}
            <div className="text-sm leading-relaxed">
              <h3 className="font-semibold text-white">
                {allergens.length > 0 ? (
                  <>
                    Contains: <span className="uppercase tracking-wide">{allergens.join(', ')}</span>
                  </>
                ) : (
                  'No major allergens in the recipe'
                )}
              </h3>
              <p className="mt-1 text-white/60">
                Made in a kitchen that also handles milk. If you have a severe allergy, please check with us before ordering.
              </p>
            </div>
          </div>

          <h3 className="mt-10 font-display text-2xl uppercase">Spice meter</h3>
          <div className="mt-4 flex items-center gap-4">
            <div className="h-3 flex-1 overflow-hidden rounded-full bg-white/10" aria-hidden>
              <div
                className="h-full rounded-full"
                style={{ width: `${Math.max(6, (flavour.spiceLevel / 3) * 100)}%`, background: 'linear-gradient(90deg, #FFC233, #FF4A1C)' }}
              />
            </div>
            <SpiceMeter level={flavour.spiceLevel} showLabel />
          </div>
        </div>

        <div className="rounded-[28px] bg-white/5 p-6 md:p-10">
          <h2 className="font-display text-4xl uppercase md:text-5xl">Nutrition</h2>
          <table className="mt-6 w-full text-left text-sm">
            <caption className="caption-bottom pt-4 text-left text-xs text-white/50">
              Sample values for demonstration only, not real nutrition data.
            </caption>
            <thead>
              <tr className="border-b border-white/15 text-xs uppercase tracking-[0.15em] text-white/60">
                <th scope="col" className="py-3 font-semibold">
                  Typical values
                </th>
                <th scope="col" className="py-3 text-right font-semibold">
                  Per 100g
                </th>
                <th scope="col" className="py-3 text-right font-semibold">
                  Per pack ({flavour.weight})
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.label} className="border-b border-white/10">
                  <th scope="row" className={`py-3 font-normal ${r.label.startsWith(' ') ? 'pl-4 text-white/60' : ''}`}>
                    {r.label.trim()}
                  </th>
                  <td className="py-3 text-right tabular-nums">
                    {r.per100}
                    {r.unit}
                  </td>
                  <td className="py-3 text-right tabular-nums">
                    {round((r.per100 * grams) / 100)}
                    {r.unit}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
