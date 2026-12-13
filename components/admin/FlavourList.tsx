'use client';
import Link from 'next/link';
import { useRef, useState } from 'react';
import { Reorder, useDragControls } from 'framer-motion';
import { GripVertical, Pencil } from 'lucide-react';
import { formatBDT } from '@/lib/format';
import { LOW_STOCK_THRESHOLD } from '@/lib/pricing';
import { cn } from '@/lib/text';

type Row = { id: number; name: string; price: number; stock: number; active: boolean; bgFrom: string; bgTo: string };

export default function FlavourList({ initial }: { initial: Row[] }) {
  const [rows, setRows] = useState(initial);
  const [msg, setMsg] = useState('');
  const saved = useRef(initial.map((r) => r.id).join());

  async function saveOrder(list = rows) {
    const ids = list.map((r) => r.id);
    if (ids.join() === saved.current) return;
    const res = await fetch('/api/admin/flavours/reorder', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ids }) });
    if (res.ok) saved.current = ids.join();
    setMsg(res.ok ? 'Carousel order saved.' : 'Could not save the new order.');
  }

  function move(i: number, dir: -1 | 1) {
    const j = i + dir;
    if (j < 0 || j >= rows.length) return;
    const next = [...rows];
    [next[i], next[j]] = [next[j], next[i]];
    setRows(next);
    saveOrder(next);
  }

  async function toggle(row: Row) {
    setRows((rs) => rs.map((r) => (r.id === row.id ? { ...r, active: !r.active } : r)));
    const res = await fetch(`/api/admin/flavours/${row.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ active: !row.active }) });
    if (!res.ok) {
      setRows((rs) => rs.map((r) => (r.id === row.id ? { ...r, active: row.active } : r)));
      setMsg('Could not update the flavour.');
    } else setMsg(`${row.name} is now ${row.active ? 'hidden' : 'live'}.`);
  }

  if (rows.length === 0) return <p className="rounded-2xl bg-white/5 p-8 text-center text-white/50">No flavours yet.</p>;

  return (
    <>
      <Reorder.Group axis="y" values={rows} onReorder={setRows} className="space-y-2">
        {rows.map((r, i) => (
          <Item key={r.id} row={r} index={i} total={rows.length} onDrop={() => saveOrder()} onMove={move} onToggle={toggle} />
        ))}
      </Reorder.Group>
      <p role="status" className="mt-3 min-h-5 text-sm text-white/50">{msg}</p>
    </>
  );
}

type ItemProps = { row: Row; index: number; total: number; onDrop: () => void; onMove: (i: number, d: -1 | 1) => void; onToggle: (r: Row) => void };

function Item({ row: r, index, total, onDrop, onMove, onToggle }: ItemProps) {
  const controls = useDragControls();
  const low = r.stock < LOW_STOCK_THRESHOLD;
  return (
    <Reorder.Item
      value={r}
      dragListener={false}
      dragControls={controls}
      onDragEnd={onDrop}
      className={cn('flex items-center gap-3 rounded-2xl bg-[#161616] p-3 pr-4 shadow-sm', !r.active && 'opacity-60')}
    >
      <button
        type="button"
        aria-label={`Reorder ${r.name}. Use arrow keys to move.`}
        onPointerDown={(e) => controls.start(e)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowUp') (e.preventDefault(), onMove(index, -1));
          if (e.key === 'ArrowDown') (e.preventDefault(), onMove(index, 1));
        }}
        className="grid size-9 cursor-grab touch-none place-items-center rounded-lg text-white/40 hover:bg-white/10 hover:text-white active:cursor-grabbing"
      >
        <GripVertical size={18} />
      </button>
      <span className="w-6 text-center text-xs tabular-nums text-white/40">{index + 1}</span>
      <span className="size-9 shrink-0 rounded-full" style={{ background: `radial-gradient(circle, ${r.bgTo}, ${r.bgFrom})` }} aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{r.name}</span>
        <span className="text-xs text-white/50">
          {formatBDT(r.price)} · <span className={low ? 'text-amber-300' : ''}>{r.stock} in stock</span>
        </span>
      </span>
      <label className="flex cursor-pointer items-center gap-2 text-xs text-white/60">
        <span className="max-sm:sr-only">{r.active ? 'Live' : 'Hidden'}</span>
        <button
          type="button"
          role="switch"
          aria-checked={r.active}
          aria-label={`${r.name} visible in shop`}
          onClick={() => onToggle(r)}
          className={cn('relative h-6 w-11 rounded-full transition-colors', r.active ? 'bg-emerald-500' : 'bg-white/20')}
        >
          <span className={cn('absolute top-0.5 size-5 rounded-full bg-white transition-transform', r.active ? 'translate-x-[22px]' : 'translate-x-0.5')} />
        </button>
      </label>
      <Link href={`/admin/flavours/${r.id}`} aria-label={`Edit ${r.name}`} className="grid size-9 place-items-center rounded-lg text-white/60 hover:bg-white/10 hover:text-white">
        <Pencil size={16} />
      </Link>
      <span className="sr-only">
        Position {index + 1} of {total}
      </span>
    </Reorder.Item>
  );
}
