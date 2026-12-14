'use client';
import { useMemo, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { ImageUp, Trash2, X } from 'lucide-react';
import type { Flavour, SpiceLevel } from '@/data/flavours';
import { readableOn } from '@/lib/color';
import { splitTitle, cn } from '@/lib/text';
import type { FlavourInput } from '@/lib/validation';
import SunburstBackground from '@/components/hero/SunburstBackground';
import PacketArt from '@/components/ui/PacketArt';
import { Button } from '@/components/ui/Button';

type Initial = FlavourInput & { id: string };

const EMPTY: FlavourInput = {
  name: '',
  slug: '',
  shortName: '',
  tagline: '',
  description: '',
  packetImage: '',
  chipImage: '',
  bgFrom: '#4A1A8C',
  bgTo: '#FF8A1F',
  ring: '#FFB45C',
  accent: '#FF8A1F',
  textColor: '#FFFFFF',
  seasoning: '#FFF4D6',
  price: 35,
  weight: '52g',
  spiceLevel: 0,
  ingredients: ['Potatoes', 'Sunflower oil'],
  allergens: [],
  stock: 100,
  active: true,
  bestseller: false,
};

const COLOURS: Array<{ key: keyof FlavourInput; label: string; hint: string }> = [
  { key: 'bgFrom', label: 'Outer ring', hint: 'Background edge' },
  { key: 'bgTo', label: 'Inner glow', hint: 'Centre of the rings' },
  { key: 'ring', label: 'Ring highlight', hint: 'Packet burst, card rings' },
  { key: 'accent', label: 'Accent', hint: 'Buttons, badges' },
  { key: 'textColor', label: 'Title text', hint: 'Hero title colour' },
  { key: 'seasoning', label: 'Seasoning', hint: 'Dots on chip art' },
];

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, ' ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);

export default function FlavourForm({ initial }: { initial?: Initial }) {
  const router = useRouter();
  const editing = !!initial;
  const [v, setV] = useState<FlavourInput>(initial ?? EMPTY);
  const [ingredientsText, setIngredientsText] = useState((initial ?? EMPTY).ingredients.join(', '));
  const [allergensText, setAllergensText] = useState((initial?.allergens ?? []).join(', '));
  const [slugTouched, setSlugTouched] = useState(editing);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const set = <K extends keyof FlavourInput>(k: K, val: FlavourInput[K]) => setV((s) => ({ ...s, [k]: val }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setFormError('');
    const body: FlavourInput = {
      ...v,
      ingredients: ingredientsText.split(/[,\n]/).map((s) => s.trim()).filter(Boolean),
      allergens: allergensText.split(/[,\n]/).map((s) => s.trim()).filter(Boolean),
    };
    const res = await fetch(editing ? `/api/admin/flavours/${initial!.id}` : '/api/admin/flavours', {
      method: editing ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setErrors(data.fields ?? {});
      setFormError(data.error ?? 'Could not save.');
      return;
    }
    router.push('/admin/flavours');
    router.refresh();
  }

  async function remove() {
    if (!confirmDelete) return setConfirmDelete(true);
    setBusy(true);
    const res = await fetch(`/api/admin/flavours/${initial!.id}`, { method: 'DELETE' });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    setConfirmDelete(false);
    if (!res.ok) return setFormError(data.error ?? 'Could not delete.');
    router.push('/admin/flavours');
    router.refresh();
  }

  const input = (k: keyof FlavourInput) =>
    cn(
      'mt-1.5 w-full rounded-xl border bg-white/5 px-3.5 py-2.5 text-sm focus:outline-none',
      errors[k] ? 'border-[#FF8A80]/70' : 'border-white/15 focus:border-white/60',
    );

  return (
    <form onSubmit={submit} noValidate className="grid gap-6 2xl:grid-cols-[1fr_440px]">
      <div className="space-y-6">
        <Card title="Basics">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name" error={errors.name}>
              <input
                className={input('name')}
                value={v.name}
                onChange={(e) => {
                  const name = e.target.value.toUpperCase();
                  setV((s) => ({ ...s, name, slug: slugTouched ? s.slug : slugify(name) }));
                }}
                placeholder="CHEDDAR & SOUR CREAM"
              />
            </Field>
            <Field label="Slug (URL)" error={errors.slug} hint={`/flavours/${v.slug || '…'}`}>
              <input
                className={input('slug')}
                value={v.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  set('slug', slugify(e.target.value));
                }}
              />
            </Field>
            <Field label="Short name" error={errors.shortName} hint="Used in the carousel index">
              <input className={input('shortName')} value={v.shortName} onChange={(e) => set('shortName', e.target.value)} placeholder="Cheddar" />
            </Field>
            <Field label="Weight" error={errors.weight}>
              <input className={input('weight')} value={v.weight} onChange={(e) => set('weight', e.target.value)} placeholder="52g" />
            </Field>
            <Field label="Tagline" error={errors.tagline} wide>
              <input className={input('tagline')} value={v.tagline} onChange={(e) => set('tagline', e.target.value)} />
            </Field>
            <Field label="Description" error={errors.description} wide>
              <textarea rows={3} className={input('description')} value={v.description} onChange={(e) => set('description', e.target.value)} />
            </Field>
            <Field label="Ingredients" error={errors.ingredients} hint="Separate with commas" wide>
              <textarea rows={2} className={input('ingredients')} value={ingredientsText} onChange={(e) => setIngredientsText(e.target.value)} />
            </Field>
            <Field label="Allergens" error={errors.allergens} hint="e.g. Milk, Soy. Leave empty if none" wide>
              <input className={input('allergens')} value={allergensText} onChange={(e) => setAllergensText(e.target.value)} />
            </Field>
          </div>
        </Card>

        <Card title="Price, stock and visibility">
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Price (BDT)" error={errors.price}>
              <input type="number" min={1} inputMode="numeric" className={input('price')} value={v.price} onChange={(e) => set('price', Number(e.target.value))} />
            </Field>
            <Field label="Stock (bags)" error={errors.stock}>
              <input type="number" min={0} inputMode="numeric" className={input('stock')} value={v.stock} onChange={(e) => set('stock', Number(e.target.value))} />
            </Field>
            <Field label="Spice level" error={errors.spiceLevel}>
              <select className={input('spiceLevel')} value={v.spiceLevel} onChange={(e) => set('spiceLevel', Number(e.target.value))}>
                {['0 · No heat', '1 · Mild', '2 · Hot', '3 · Fiery'].map((l, i) => (
                  <option key={i} value={i} className="bg-neutral-900">
                    {l}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <div className="mt-5 flex flex-wrap gap-6">
            <Toggle label="Active (shown in shop)" checked={v.active} onChange={(c) => set('active', c)} />
            <Toggle label="Bestseller badge" checked={v.bestseller} onChange={(c) => set('bestseller', c)} />
          </div>
        </Card>

        <Card title="Colours">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {COLOURS.map(({ key, label, hint }) => (
              <Field key={key} label={label} hint={hint} error={errors[key]}>
                <div className="mt-1.5 flex items-center gap-2">
                  <input
                    type="color"
                    aria-label={`${label} colour picker`}
                    value={v[key] as string}
                    onChange={(e) => set(key, e.target.value.toUpperCase() as never)}
                    className="h-10 w-12 cursor-pointer rounded-lg border border-white/15 bg-transparent p-1"
                  />
                  <input
                    aria-label={`${label} hex value`}
                    className={cn(input(key), 'mt-0 font-mono uppercase')}
                    value={v[key] as string}
                    maxLength={7}
                    onChange={(e) => set(key, e.target.value as never)}
                  />
                </div>
              </Field>
            ))}
          </div>
        </Card>

        <Card title="Images">
          <p className="-mt-2 mb-4 text-xs text-white/50">
            Transparent PNG or WebP, about 800px tall, ideally under 300 KB. Leave empty to use the built-in illustration.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <ImageField label="Packet image" value={v.packetImage} error={errors.packetImage} onChange={(p) => set('packetImage', p)} />
            <ImageField label="Single chip image" value={v.chipImage} error={errors.chipImage} onChange={(p) => set('chipImage', p)} />
          </div>
        </Card>
      </div>

      <div className="space-y-4 2xl:sticky 2xl:top-8 2xl:h-fit">
        <Preview v={v} ingredients={ingredientsText} />
        {formError && (
          <p role="alert" className="rounded-xl bg-[#FF3B2F]/15 px-4 py-3 text-sm text-[#FFB4AB]">
            {formError}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" variant="white" disabled={busy}>
            {busy ? 'Saving…' : editing ? 'Save changes' : 'Create flavour'}
          </Button>
          <Button variant="glass" onClick={() => router.push('/admin/flavours')}>
            Cancel
          </Button>
          {editing && (
            <button
              type="button"
              onClick={remove}
              disabled={busy}
              className="ml-auto inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm text-[#FFB4AB] hover:bg-[#FF8A80]/10"
            >
              <Trash2 size={15} aria-hidden /> {confirmDelete ? 'Click again to delete' : 'Delete'}
            </button>
          )}
        </div>
      </div>
    </form>
  );
}

function Preview({ v, ingredients }: { v: FlavourInput; ingredients: string }) {
  const flavour: Flavour = useMemo(
    () => ({
      id: 'preview',
      slug: v.slug,
      name: v.name || 'NEW FLAVOUR',
      shortName: v.shortName,
      tagline: v.tagline,
      description: v.description,
      packetImage: v.packetImage,
      chipImage: v.chipImage,
      colors: { bgFrom: v.bgFrom, bgTo: v.bgTo, ring: v.ring, accent: v.accent, text: v.textColor, seasoning: v.seasoning },
      price: v.price,
      weight: v.weight || '52g',
      spiceLevel: (Math.max(0, Math.min(3, v.spiceLevel)) as SpiceLevel) ?? 0,
      ingredients: ingredients.split(','),
      inStock: true,
    }),
    [v, ingredients],
  );
  const valid = (c: string) => /^#[0-9a-fA-F]{6}$/.test(c);
  const vars = {
    '--bg-from': valid(v.bgFrom) ? v.bgFrom : '#333333',
    '--bg-to': valid(v.bgTo) ? v.bgTo : '#666666',
    '--ring': valid(v.ring) ? v.ring : '#999999',
    '--stage-x': '50%',
    '--stage-y': '44%',
    '--ru': '4.4px',
  } as CSSProperties;

  return (
    <section aria-label="Live preview" className="overflow-hidden rounded-2xl bg-white/5">
      <p className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-white/50">Live preview: hero</p>
      <div className="relative aspect-[4/5] overflow-hidden" style={vars}>
        <SunburstBackground reduced />
        <div className="absolute left-1/2 top-[44%] z-10 aspect-[2/3] h-[58%] -translate-x-1/2 -translate-y-1/2 drop-shadow-2xl">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {v.packetImage ? <img src={v.packetImage} alt="" className="h-full w-full object-contain" /> : <PacketArt flavour={flavour} />}
        </div>
        <div className="absolute inset-x-0 bottom-6 z-20 flex flex-col items-center px-4 text-center">
          <p className="hero-title font-display text-[34px] uppercase leading-[0.9]" style={{ color: valid(v.textColor) ? v.textColor : '#fff' }}>
            {splitTitle(flavour.name).map((l, i) => (
              <span key={i} className="block">
                {l}
              </span>
            ))}
          </p>
          <span
            className="mt-3 rounded-full px-4 py-1.5 text-xs font-semibold"
            style={{ background: valid(v.accent) ? v.accent : '#fff', color: readableOn(valid(v.accent) ? v.accent : '#FFFFFF') }}
          >
            Explore flavour →
          </span>
        </div>
      </div>
    </section>
  );
}

function ImageField({ label, value, error, onChange }: { label: string; value: string; error?: string; onChange: (p: string) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  async function upload(file: File) {
    setBusy(true);
    setMsg('');
    const body = new FormData();
    body.append('file', file);
    const res = await fetch('/api/admin/upload', { method: 'POST', body });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setMsg(data.error ?? 'Upload failed.');
    onChange(data.path);
    setMsg(file.size > 300 * 1024 ? `Uploaded (${Math.round(file.size / 1024)} KB, consider compressing below 300 KB).` : 'Uploaded.');
  }

  return (
    <div>
      <span className="text-sm text-white/80">{label}</span>
      <div className="mt-1.5 flex items-center gap-3 rounded-xl border border-dashed border-white/20 p-3">
        <div className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-lg bg-white/5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {value ? <img src={value} alt="" className="h-full w-full object-contain" /> : <span className="text-[10px] text-white/40">Built-in</span>}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="glass" size="sm" onClick={() => ref.current?.click()} disabled={busy}>
            <ImageUp size={14} aria-hidden /> {busy ? 'Uploading…' : 'Upload'}
          </Button>
          {value && (
            <Button variant="glass" size="sm" onClick={() => onChange('')}>
              <X size={14} aria-hidden /> Remove
            </Button>
          )}
        </div>
        <input
          ref={ref}
          type="file"
          accept="image/png,image/webp,image/jpeg,image/avif"
          className="sr-only"
          aria-label={`Upload ${label}`}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) upload(f);
            e.target.value = '';
          }}
        />
      </div>
      {(msg || error) && <p className={cn('mt-1 text-xs', error ? 'text-[#FFB4AB]' : 'text-white/50')}>{error ?? msg}</p>}
    </div>
  );
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl bg-white/5 p-5 md:p-6">
      <h2 className="mb-4 font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function Field({ label, error, hint, wide, children }: { label: string; error?: string; hint?: string; wide?: boolean; children: ReactNode }) {
  return (
    <label className={cn('block', wide && 'sm:col-span-2')}>
      <span className="text-sm text-white/80">{label}</span>
      {children}
      {(error || hint) && <span className={cn('mt-1 block text-xs', error ? 'text-[#FFB4AB]' : 'text-white/40')}>{error ?? hint}</span>}
    </label>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (c: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="flex items-center gap-3 text-sm">
      <span className={cn('relative h-6 w-11 rounded-full transition-colors', checked ? 'bg-emerald-500' : 'bg-white/20')}>
        <span className={cn('absolute top-0.5 size-5 rounded-full bg-white transition-transform', checked ? 'translate-x-[22px]' : 'translate-x-0.5')} />
      </span>
      {label}
    </button>
  );
}
