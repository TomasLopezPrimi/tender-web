'use client';

import { useState } from 'react';
import Image from 'next/image';
import { PricingConfig, ProductSize, Product } from '@/types/products';
import PromoLabel from '@/components/ui/promo-label';
import { getGlobalDiscountLabel, shouldShowGlobalDiscountLabel } from '@/lib/pricing';
import ProductGallery from './detail/product-gallery';
import SizeSelector from './detail/size-selector';
import PriceBlock from './detail/price-block';
import HangingSpaceNote from './detail/hanging-space-note';
import AddToCartButton from './detail/add-to-cart-button';
import { getDefaultProductSize, selectionForSku } from '@/lib/product-dimensions';

interface ProductClientPageProps {
  product: Product;
  sku: string;
  pricingConfig: PricingConfig;
  interestFreeInstallments: number | null;
}

export default function ProductClientPage({ product, sku, pricingConfig, interestFreeInstallments }: ProductClientPageProps) {
  const defaultSize = getDefaultProductSize(product.sizes);
  const [selection, setSelection] = useState<{ sku: string; size: ProductSize | null }>(() => ({ sku, size: defaultSize }));
  const selectedSize = selectionForSku(selection, sku, defaultSize);
  const setSelectedSize = (size: ProductSize | null) => setSelection({ sku, size });

  const globalLabel = getGlobalDiscountLabel(pricingConfig);
  const showGlobalLabel = shouldShowGlobalDiscountLabel(pricingConfig);

  return (
    <div className="container mx-auto px-4 pt-6 lg:pt-12 max-w-7xl">
      {showGlobalLabel && <div className="mb-6"><PromoLabel label={globalLabel} variant="hero" /></div>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-12 lg:gap-y-12 xl:gap-x-20">
        {/* COLUMNA IZQUIERDA: GALERÍA */}
        <ProductGallery images={product.images} title={product.title} />

        {/* COLUMNA DERECHA: INFO COMPRA */}
        <div className="contents lg:col-span-5 lg:flex lg:flex-col">
          <div className="order-6 lg:order-none mb-6 flex items-center justify-between">
            <Image src="/images/producto/garantia.png" alt="Garantía" width={50} height={50} className="opacity-80" />
            <span className="text-[11px] font-bold text-(--tender-text-muted) tracking-widest uppercase">SKU: {product.code}</span>
          </div>
          <h1 className="order-first lg:order-none text-3xl md:text-4xl font-serif text-(--tender-navy) leading-tight mb-4">{product.title}</h1>

          <p className="order-7 lg:order-none text-(--tender-text-dark) leading-relaxed text-sm mb-6 border-l-2 border-(--tender-cyan)/20 pl-4 italic">{product.description}</p>

          <div className="order-3 lg:order-none">
            <SizeSelector key={sku} sizes={product.sizes} selectedSize={selectedSize} onChange={setSelectedSize} />
          </div>

          <div className="order-2 lg:order-none">
            <PriceBlock
              sizes={product.sizes}
              selectedSize={selectedSize}
              pricingConfig={pricingConfig}
              interestFreeInstallments={interestFreeInstallments}
            />
          </div>
          {selectedSize && <p className="order-1 lg:order-none mb-2 lg:mb-4 text-sm font-semibold text-(--tender-navy)" aria-live="polite">
            Medida elegida: {selectedSize.name}
          </p>}

          <div className="order-5 lg:order-none">
            <HangingSpaceNote sku={sku} selectedSize={selectedSize} />
          </div>

          <div className="order-4 lg:order-none mb-6 lg:mb-0">
            <AddToCartButton product={product} selectedSize={selectedSize} />
          </div>
        </div>
      </div>
    </div>
  );
}
