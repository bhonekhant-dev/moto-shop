import type { Metadata } from "next";
import { Suspense } from "react";
import { CategoryView } from "@/components/views/category-view";
import { categories } from "@/lib/categories";

export function generateStaticParams() {
  return categories.map((category) => ({ slug: category.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = categories.find((item) => item.id === slug);
  return { title: category?.name.my ?? "အမျိုးအစား" };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <Suspense fallback={<p className="text-muted">ဖွင့်နေသည်</p>}>
      <CategoryView slug={slug} />
    </Suspense>
  );
}
