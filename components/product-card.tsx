"use client";

import Link from "next/link";
import { text } from "@/lib/store";
import type { Product } from "@/lib/types";
import { ProductArt } from "./product-art";
import { useShop } from "./shop-provider";
import { CartControl, Price, StockNote } from "./ui";

export function ProductCard({ product }: { product: Product }) {
  const { lang } = useShop();
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface">
      <Link href={`/p/${product.slug}`} className="block">
        <ProductArt
          category={product.category}
          id={product.id}
          icon={product.icon}
          mark={product.mark}
          className="aspect-square w-full"
        />
        <div className="px-3 pt-2.5">
          <p className="text-xs tracking-wide text-muted uppercase">{product.brand}</p>
          <h2 className="clamp-2 mt-0.5 text-[15px] leading-snug font-semibold">
            {text(product.name, lang)}
          </h2>
          <div className="mt-1.5">
            <Price amount={product.price} compareAt={product.compareAt} />
          </div>
          <div className="mt-1 mb-2">
            <StockNote stock={product.stock} />
          </div>
        </div>
      </Link>
      <div className="mt-auto px-3 pb-3">
        <CartControl productId={product.id} />
      </div>
    </article>
  );
}

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}
