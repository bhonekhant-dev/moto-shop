import type { Metadata } from "next";
import { ProductView } from "@/components/views/product-view";
import { baseProducts } from "@/lib/catalog";

export function generateStaticParams() {
  return baseProducts.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = baseProducts.find((item) => item.slug === slug);
  return { title: product?.name.my ?? "ပစ္စည်း" };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ProductView key={slug} slug={slug} />;
}
