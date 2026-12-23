import type { Metadata } from 'next';
import { cache } from 'react';
import { connection } from 'next/server';
import { notFound } from 'next/navigation';
import { getMetadataBySku } from '@/lib/products';
import { getHydratedProducts } from '@/lib/api/catalog';
import { getInterestFreeInstallments } from '@/config';
import ProductClientPage from '@/components/productos/product-client-page';
import ProductInfoSections from '@/components/productos/detail/product-info-sections';
import { absoluteUrl } from '@/lib/site';
import { getDefaultProductSize, getSizeKeys } from '@/lib/product-dimensions';
import { getProductJsonLd, getProductVariants } from '@/lib/product-offers';
import JsonLd from '@/components/seo/json-ld';

interface ProductPageProps {
  params: Promise<{ sku: string }>;
  searchParams: Promise<{ medida?: string | string[] }>;
}

const loadProduct = cache(async (sku: string, medida?: string) => {
  const metadata = getMetadataBySku(sku);
  if (!metadata) notFound();

  await connection();
  const { products, pricingConfig, pricingAvailable } = await getHydratedProducts([metadata]);
  const product = products[0];
  if (!product) notFound();

  const keys = getSizeKeys(product.sizes);
  const selected = medida === undefined
    ? getDefaultProductSize(product.sizes)
    : product.sizes[keys.indexOf(medida)];
  if (!selected) notFound();

  const initialSizeIndex = product.sizes.indexOf(selected);
  const variants = pricingAvailable ? getProductVariants(product, pricingConfig) : [];
  const current = variants.find((variant) => variant.sku === `${sku}-${keys[initialSizeIndex]}`);
  const jsonLd = current && getProductJsonLd(product, [current, ...variants.filter((v) => v !== current)]);
  return { product, pricingConfig, jsonLd, initialSizeIndex, explicitVariant: medida ? current : undefined };
});

async function getPageData({ params, searchParams }: ProductPageProps) {
  const [{ sku }, { medida }] = await Promise.all([params, searchParams]);
  if (Array.isArray(medida)) notFound();
  return loadProduct(sku, medida);
}

export async function generateMetadata(props: ProductPageProps): Promise<Metadata> {
  const { product, explicitVariant } = await getPageData(props);
  const canonical = absoluteUrl(`/producto/${product.sku}`);
  const title = explicitVariant?.name ?? product.title;

  return {
    title: { absolute: `${product.title} | Tender® Original` },
    description: `Comprá ${title} online. ${product.description}`,
    alternates: { canonical },
    robots: { 'max-image-preview': 'large' },
    openGraph: {
      title: `${title} | Tender®`,
      description: product.description,
      url: explicitVariant?.url ?? canonical,
      images: [{ url: absoluteUrl(product.images[0]), alt: title }],
    },
  };
}

export default async function ProductPage(props: ProductPageProps) {
  const { product, pricingConfig, jsonLd, initialSizeIndex } = await getPageData(props);

  return (
    <>
      {jsonLd && <JsonLd data={jsonLd} />}
      <main className="min-h-screen bg-white pb-20">
        <ProductClientPage
          key={`${product.sku}-${initialSizeIndex}`}
          product={product}
          initialSizeIndex={initialSizeIndex}
          pricingConfig={pricingConfig}
          interestFreeInstallments={getInterestFreeInstallments()}
        />
        <ProductInfoSections product={product} />
      </main>
    </>
  );
}
