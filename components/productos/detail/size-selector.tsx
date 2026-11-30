'use client';

import { useMemo, useState } from 'react';
import { ProductSize } from '@/types/products';
import { getDimensionOptions, getWidths, resolveLength, resolveOption, resolveSize } from '@/lib/product-dimensions';

interface SizeSelectorProps {
  sizes: ProductSize[];
  selectedSize: ProductSize | null;
  onChange: (size: ProductSize | null) => void;
}

const meters = (value: number) =>
  new Intl.NumberFormat('es-AR', { maximumFractionDigits: 3 }).format(value / 1000);

export default function SizeSelector({ sizes, selectedSize, onChange }: SizeSelectorProps) {
  const { valid: dimensionsValid, lengths } = useMemo(() => getDimensionOptions(sizes), [sizes]);
  const [pendingLength, setPendingLength] = useState<number | null>(null);
  const [pendingWidth, setPendingWidth] = useState<number | null>(null);
  const length = selectedSize?.largo_mm ?? pendingLength ?? (lengths.length === 1 ? lengths[0] : null);
  const widths = getWidths(sizes, length ?? null);
  const width = selectedSize?.ancho_mm ?? pendingWidth ?? (widths.length === 1 ? widths[0] : null);

  const chooseLength = (next: number) => {
    const resolved = resolveLength(sizes, next, width ?? null);
    setPendingLength(next);
    setPendingWidth(resolved.width);
    onChange(resolved.selectedSize);
  };
  const chooseWidth = (next: number) => {
    setPendingWidth(next);
    onChange(resolveSize(sizes, length!, next));
  };
  const selectRange = (values: number[], current: number | null | undefined, update: (value: number) => void, label: string) => {
    const index = current == null ? -1 : values.indexOf(current);
    const choose = (nextIndex: number) => update(values[nextIndex]);
    if (values.length === 1) return <p className="min-h-11 flex items-center text-sm font-semibold text-(--tender-navy)">{meters(values[0])} m</p>;
    if (values.length <= 5) return (
      <div className="flex flex-wrap gap-2">
        {values.map((value) => <button key={value} type="button" aria-pressed={value === current} onClick={() => update(value)}
          className={`min-h-11 min-w-16 rounded-lg border px-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--tender-cyan) ${value === current ? 'border-(--tender-cyan) bg-(--tender-cyan)/10 text-(--tender-navy)' : 'border-gray-200 text-(--tender-text-muted)'}`}>
          {meters(value)} m
        </button>)}
      </div>
    );
    return <div className="grid grid-cols-[44px_1fr_44px] items-center gap-2">
      <button type="button" aria-label={`Anterior ${label}`} disabled={index <= 0} onClick={() => choose(index < 0 ? 0 : index - 1)} className="min-h-11 rounded-lg border disabled:opacity-40">−</button>
      <input aria-label={label} aria-valuetext={`${current == null ? 'Elegí una medida' : `${meters(current)} metros`}`} type="range" min={0} max={values.length - 1} step={1} value={Math.max(0, index)}
        onChange={(event) => choose(Number(event.target.value))} onClick={(event) => { if (index < 0) choose(Number((event.target as HTMLInputElement).value)); }}
        className="h-11 w-full accent-(--tender-cyan) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--tender-cyan)" />
      <button type="button" aria-label={`Siguiente ${label}`} disabled={index >= values.length - 1} onClick={() => choose(index < 0 ? 0 : index + 1)} className="min-h-11 rounded-lg border disabled:opacity-40">+</button>
    </div>;
  };

  if (!dimensionsValid) return (
    <div className="mb-8">
      <label htmlFor="product-size" className="mb-3 block text-[10px] font-black uppercase tracking-[0.2em] text-(--tender-navy)">Medida del Tender</label>
      <select id="product-size" value={selectedSize ? String(sizes.indexOf(selectedSize)) : ''} onChange={(event) => onChange(resolveOption(sizes, Number(event.target.value)))}
        className="min-h-12 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm text-(--tender-navy) focus-visible:outline-2 focus-visible:outline-(--tender-cyan)">
        <option value="" disabled>Elige una opción...</option>
        {sizes.map((size, index) => <option key={`${size.name}-${index}`} value={index}>{size.name} metros</option>)}
      </select>
    </div>
  );

  return <section aria-label="Elegí las medidas" className="mb-6 rounded-xl border border-(--tender-navy)/10 bg-white p-4 sm:p-5">
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 className="text-xs font-black uppercase tracking-[0.16em] text-(--tender-navy)">Medida del Tender</h2>
      {selectedSize && <span className="text-sm font-bold text-(--tender-cyan)">{meters(selectedSize.largo_mm!)} × {meters(selectedSize.ancho_mm!)} m</span>}
      {!selectedSize && <span className="text-xs text-(--tender-text-muted)">Elegí las dos medidas</span>}
    </div>
    <div className="space-y-4">
      <div><p className="mb-2 text-xs font-semibold text-(--tender-navy)">Largo <span className="font-normal text-(--tender-text-muted)">{length == null ? '—' : `${meters(length)} m`}</span></p>
        {selectRange(lengths, length, chooseLength, 'Largo')}</div>
      <div><p className="mb-2 text-xs font-semibold text-(--tender-navy)">Ancho <span className="font-normal text-(--tender-text-muted)">{width == null ? '—' : `${meters(width)} m`}</span></p>
        {widths.length ? selectRange(widths, width, chooseWidth, 'Ancho') : <p className="min-h-11 flex items-center text-sm text-(--tender-text-muted)">Elegí primero el largo</p>}</div>
    </div>
  </section>;
}
