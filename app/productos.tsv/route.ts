import { getHydratedProducts } from '@/lib/api/catalog';
import { getProductVariants } from '@/lib/product-offers';
import { baseProductMetadata } from '@/lib/products';

export async function GET() {
  const { products, pricingConfig, pricingAvailable } = await getHydratedProducts(baseProductMetadata);
  if (!pricingAvailable || !products.length) return new Response(null, { status: 503 });

  const rows = products.flatMap((product) => getProductVariants(product, pricingConfig).map((variant) => [
    variant.sku, product.sku, variant.name, variant.description, variant.url, variant.image,
    'in_stock', `${variant.offers.price.toFixed(2)} ${variant.offers.priceCurrency}`,
    'new', variant.brand.name, variant.size,
  ]));
  if (!rows.length) return new Response(null, { status: 503 });

  const header = ['id', 'item_group_id', 'title', 'description', 'link', 'image_link',
    'availability', 'price', 'condition', 'brand', 'size'];
  const tsv = [header, ...rows].map((row) =>
    row.map((value) => value.replace(/[\t\r\n]/g, ' ')).join('\t')
  ).join('\n');
  return new Response(tsv, {
    headers: { 'Content-Type': 'text/tab-separated-values; charset=utf-8' },
  });
}
