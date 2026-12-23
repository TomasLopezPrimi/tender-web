import { useState } from 'react';
import { getSizeKeys } from '@/lib/product-dimensions';
import type { ProductSize } from '@/types/products';

export function useProductSize(sizes: ProductSize[], initialSizeIndex: number) {
  const [selectedSize, setSelectedSize] = useState<ProductSize | null>(sizes[initialSizeIndex]);

  function changeSize(size: ProductSize | null) {
    setSelectedSize(size);
    const url = new URL(window.location.href);
    const key = size && getSizeKeys(sizes)[sizes.indexOf(size)];
    if (key) url.searchParams.set('medida', key);
    else url.searchParams.delete('medida');
    window.history.replaceState(null, '', url);
  }

  return { selectedSize, changeSize };
}
