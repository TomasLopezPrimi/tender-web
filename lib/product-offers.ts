import { getSizeKeys } from '@/lib/product-dimensions';
import { applyGlobalDiscount } from '@/lib/pricing';
import { absoluteUrl, SITE_URL } from '@/lib/site';
import type { PricingConfig, Product } from '@/types/products';

const brand = { '@type': 'Brand', '@id': `${SITE_URL}/#brand`, name: 'Tender' };
const amount = new Intl.NumberFormat('en-US', {
  useGrouping: false, minimumFractionDigits: 2, maximumFractionDigits: 2,
});

export function getProductVariants(product: Product, config: PricingConfig) {
  const keys = getSizeKeys(product.sizes);
  return product.sizes.flatMap((size, index) => {
    const key = keys[index];
    // El descuento por transferencia está condicionado al medio de pago.
    const price = Number(amount.format(applyGlobalDiscount(size.price, config)));
    if (!key || !Number.isFinite(price) || price <= 0) return [];

    const url = absoluteUrl(`/producto/${product.sku}?${new URLSearchParams({ medida: key })}`);
    return [{
      '@type': 'Product',
      sku: `${product.sku}-${key}`,
      name: `${product.title} – ${size.name} m`,
      size: `${size.name} m`,
      description: product.description,
      url,
      image: absoluteUrl(product.images[0]),
      brand,
      offers: {
        '@type': 'Offer',
        url,
        price,
        priceCurrency: 'ARS',
        availability: 'https://schema.org/InStock',
        itemCondition: 'https://schema.org/NewCondition',
        seller: { '@type': 'Organization', '@id': `${SITE_URL}/#organization`, name: 'Tender Original' },
      },
    }];
  });
}

export function getProductJsonLd(product: Product, variants: ReturnType<typeof getProductVariants>) {
  const context = { '@context': 'https://schema.org' };
  if (variants.length === 1) return { ...context, ...variants[0] };
  return {
    ...context,
    '@type': 'ProductGroup',
    productGroupID: product.sku,
    name: product.title,
    description: product.description,
    url: absoluteUrl(`/producto/${product.sku}`),
    image: absoluteUrl(product.images[0]),
    brand,
    variesBy: ['https://schema.org/size'],
    hasVariant: variants,
  };
}
