import type { ProductSize } from '@/types/products';

export function getDimensionOptions(sizes: ProductSize[]) {
  const valid = sizes.length > 0 && sizes.every((size) =>
    Number.isInteger(size.largo_mm) && Number(size.largo_mm) > 0
    && Number.isInteger(size.ancho_mm) && Number(size.ancho_mm) > 0
    && size.name.trim().length > 0
  ) && new Set(sizes.map((size) => `${size.largo_mm}:${size.ancho_mm}`)).size === sizes.length
    && new Set(sizes.map((size) => size.name)).size === sizes.length;
  const lengths = valid ? [...new Set(sizes.map((size) => size.largo_mm!))].sort((a, b) => a - b) : [];
  return { valid, lengths };
}

export function getWidths(sizes: ProductSize[], length: number | null) {
  return length === null ? [] : [...new Set(
    sizes.filter((size) => size.largo_mm === length).map((size) => size.ancho_mm!)
  )].sort((a, b) => a - b);
}

export function resolveLength(
  sizes: ProductSize[],
  length: number,
  currentWidth: number | null,
) {
  const compatible = sizes.filter((size) => size.largo_mm === length);
  const matching = compatible.find((size) => size.ancho_mm === currentWidth);
  if (matching) return {
    width: matching.ancho_mm!,
    selectedSize: matching,
  };
  if (compatible.length === 1) return { width: compatible[0].ancho_mm!, selectedSize: compatible[0] };
  return { width: null, selectedSize: null };
}

export function resolveSize(sizes: ProductSize[], length: number, width: number) {
  return sizes.find((size) => size.largo_mm === length && size.ancho_mm === width) ?? null;
}

export function resolveOption(sizes: ProductSize[], optionIndex: number) {
  return sizes[optionIndex] ?? null;
}

export function resolveFixedSize(sizes: ProductSize[]) {
  const options = getDimensionOptions(sizes);
  if (!options.valid || options.lengths.length !== 1 || getWidths(sizes, options.lengths[0]).length !== 1) return null;
  return sizes[0];
}

export function getDefaultProductSize(sizes: ProductSize[]) {
  if (sizes.length === 0) return null;
  const options = getDimensionOptions(sizes);
  if (!options.valid) return sizes[0];
  const length = options.lengths[0];
  const width = Math.min(...sizes.filter((size) => size.largo_mm === length).map((size) => size.ancho_mm!));
  return resolveSize(sizes, length, width);
}

export function getSizeKeys(sizes: ProductSize[]) {
  if (getDimensionOptions(sizes).valid) {
    return sizes.map((size) => `${size.largo_mm}x${size.ancho_mm}`);
  }
  // Sin dimensiones, solo una etiqueta inequívoca puede identificar la variante.
  const names = sizes.map((size) => size.name);
  return names.map((name) => name.trim() && names.indexOf(name) === names.lastIndexOf(name) ? name : null);
}
