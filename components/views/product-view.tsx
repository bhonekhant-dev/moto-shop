"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { categories, fitments } from "@/lib/categories";
import { text } from "@/lib/store";
import { ProductArt } from "../product-art";
import { ProductGrid } from "../product-card";
import { useShop } from "../shop-provider";
import { CartControl, EmptyState, Price, QtyStepper, StockNote } from "../ui";

export function ProductView({ slug }: { slug: string }) {
  const { lang, products, t, qtyInCart } = useShop();
  const product = products.find((item) => item.slug === slug) ?? null;
  const [qty, setQty] = useState(1);

  useEffect(() => {
    document.title = product ? text(product.name, lang) : t("productMissing");
  }, [product, lang, t]);

  if (!product) {
    return (
      <EmptyState
        title={t("productMissing")}
        body={t("productMissingBody")}
        action={{ href: "/categories", label: t("categories") }}
      />
    );
  }

  const category = categories.find((item) => item.id === product.category);
  const related = products
    .filter((item) => item.category === product.category && item.id !== product.id && item.stock > 0)
    .slice(0, 4);
  const inCart = qtyInCart(product.id);

  return (
    <div className="pb-24 md:pb-0">
      <p className="mb-3 text-sm text-muted">
        <Link href={`/c/${product.category}`} className="underline decoration-line underline-offset-4">
          {category ? text(category.name, lang) : product.category}
        </Link>
      </p>
      <div className="md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-start md:gap-8">
        <ProductArt
          category={product.category}
          id={product.id}
          icon={product.icon}
          mark={product.mark}
          className="aspect-[5/3] max-h-56 w-full overflow-hidden rounded-3xl border border-line object-cover md:aspect-square md:max-h-none"
        />
        <div className="mt-4 md:mt-0">
          <p className="text-sm tracking-wide text-muted uppercase">{product.brand}</p>
          <h1 className="mt-1 text-[1.65rem] leading-snug font-semibold">{text(product.name, lang)}</h1>
          <div className="mt-3">
            <Price amount={product.price} compareAt={product.compareAt} size="lg" />
          </div>
          <div className="mt-2">
            <StockNote stock={product.stock} />
            {product.stock > 0 ? (
              <p className="text-sm text-muted">
                {t("stockLeft")} {product.stock}
              </p>
            ) : null}
          </div>
          <p className="mt-4 leading-relaxed">{text(product.description, lang)}</p>
          <h2 className="mt-5 text-sm font-semibold">{t("fitment")}</h2>
          <ul className="mt-2 flex flex-wrap gap-2">
            {product.fitment.map((id) => {
              const fit = fitments.find((item) => item.id === id);
              const label = fit ? (lang === "my" ? fit.my : fit.en) : id;
              return (
                <li key={id}>
                  <Link
                    href={`/search?q=${encodeURIComponent(fit?.en ?? id)}`}
                    className="inline-flex min-h-10 items-center rounded-full bg-chip px-3 text-sm"
                  >
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
          {product.specs.length > 0 ? (
            <div className="mt-5">
              <h2 className="text-sm font-semibold">{t("specs")}</h2>
              <dl className="mt-2 overflow-hidden rounded-2xl border border-line">
                {product.specs.map((spec) => (
                  <div key={`${spec.label.en}-${spec.value}`} className="grid grid-cols-[38%_1fr] gap-2 border-b border-line px-3 py-2.5 text-sm last:border-b-0">
                    <dt className="text-muted">{text(spec.label, lang)}</dt>
                    <dd className="font-medium">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}
          <div className="mt-5 hidden max-w-xs md:block">
            {product.stock > 0 && inCart === 0 ? (
              <div className="mb-3">
                <p className="mb-1 text-sm font-medium">{t("qty")}</p>
                <QtyStepper qty={qty} max={product.stock} onChange={setQty} />
              </div>
            ) : null}
            <CartControl productId={product.id} qtyToAdd={qty} />
          </div>
        </div>
      </div>
      {related.length > 0 ? (
        <section className="mt-10">
          <h2 className="mb-3 text-lg font-semibold">{t("related")}</h2>
          <ProductGrid products={related} />
        </section>
      ) : null}
      <div
        className="fixed inset-x-0 z-30 border-t border-line bg-surface px-4 py-2 md:hidden"
        style={{ bottom: "calc(4.5rem + env(safe-area-inset-bottom))" }}
      >
        <div className="mx-auto flex max-w-5xl items-center gap-3">
          <div className="min-w-0 flex-1">
            <Price amount={product.price} compareAt={product.compareAt} />
          </div>
          <div className="w-36 shrink-0">
            <CartControl productId={product.id} qtyToAdd={1} />
          </div>
        </div>
      </div>
      <span className="sr-only" aria-live="polite">
        {inCart > 0 ? `${t("cartItems")} ${inCart}` : ""}
      </span>
    </div>
  );
}
