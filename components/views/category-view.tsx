"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { categories } from "@/lib/categories";
import { brandsIn, filterProducts, text } from "@/lib/store";
import type { SortKey } from "@/lib/types";
import { ProductGrid } from "../product-card";
import { useShop } from "../shop-provider";
import { EmptyState, PageTitle } from "../ui";

const sorts: SortKey[] = ["featured", "price-asc", "price-desc", "name"];

const sortLabel = {
  featured: "sortFeatured",
  "price-asc": "sortPriceAsc",
  "price-desc": "sortPriceDesc",
  name: "sortName",
} as const;

export function CategoryView({ slug }: { slug: string }) {
  const { lang, products, t } = useShop();
  const category = categories.find((item) => item.id === slug) ?? null;
  const params = useSearchParams();
  const router = useRouter();
  const [sheet, setSheet] = useState(false);

  useEffect(() => {
    document.title = category ? `${text(category.name, lang)} · ${t("categories")}` : t("categoryMissing");
  }, [category, lang, t]);

  useEffect(() => {
    if (!sheet) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setSheet(false);
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [sheet]);

  const sort = sorts.includes(params.get("sort") as SortKey)
    ? (params.get("sort") as SortKey)
    : "featured";
  const selectedBrands = (params.get("brand") ?? "").split(",").filter(Boolean);
  const inStock = params.get("stock") === "1";
  const brands = useMemo(
    () => brandsIn(products, category?.id),
    [products, category?.id],
  );

  function replace(next: { sort?: string; brand?: string; stock?: string | null }) {
    const query = new URLSearchParams(params.toString());
    if (next.sort !== undefined) {
      if (!next.sort || next.sort === "featured") query.delete("sort");
      else query.set("sort", next.sort);
    }
    if (next.brand !== undefined) {
      if (!next.brand) query.delete("brand");
      else query.set("brand", next.brand);
    }
    if (next.stock !== undefined) {
      if (!next.stock) query.delete("stock");
      else query.set("stock", next.stock);
    }
    const suffix = query.toString();
    router.replace(suffix ? `?${suffix}` : "?", { scroll: false });
  }

  if (!category) {
    return (
      <EmptyState title={t("categoryMissing")} body={t("notFoundBody")} action={{ href: "/categories", label: t("categories") }} />
    );
  }

  const listed = filterProducts(products, {
    category: category.id,
    brands: selectedBrands,
    inStock,
    sort,
    lang,
  });

  return (
    <div>
      <PageTitle
        title={text(category.name, lang)}
        subtitle={`${text(category.blurb, lang)} · ${listed.length} ${t("items")}`}
      />
      <div className="mb-3 flex gap-2">
        <button type="button" className="btn btn-line min-w-28" onClick={() => setSheet(true)}>
          {t("sort")}
        </button>
        <button
          type="button"
          aria-pressed={inStock}
          className={`btn ${inStock ? "btn-primary" : "btn-line"}`}
          onClick={() => replace({ stock: inStock ? null : "1" })}
        >
          {t("inStockOnly")}
        </button>
      </div>
      <div className="scroll-row mb-4">
        <button
          type="button"
          className={`inline-flex min-h-10 shrink-0 items-center rounded-full border px-3 text-sm font-medium ${
            selectedBrands.length === 0 ? "border-ink bg-ink text-white" : "border-line bg-surface"
          }`}
          onClick={() => replace({ brand: "" })}
        >
          {t("allBrands")}
        </button>
        {brands.map((brand) => {
          const active = selectedBrands.some((item) => item.toLowerCase() === brand.toLowerCase());
          const next = active
            ? selectedBrands.filter((item) => item.toLowerCase() !== brand.toLowerCase())
            : [...selectedBrands, brand];
          return (
            <button
              key={brand}
              type="button"
              aria-pressed={active}
              className={`inline-flex min-h-10 shrink-0 items-center rounded-full border px-3 text-sm font-medium ${
                active ? "border-ink bg-ink text-white" : "border-line bg-surface"
              }`}
              onClick={() => replace({ brand: next.join(",") })}
            >
              {brand}
            </button>
          );
        })}
      </div>
      {listed.length === 0 ? (
        <EmptyState
          title={t("noMatches")}
          body={t("emptyCategory")}
          action={
            selectedBrands.length || inStock
              ? { href: `/c/${category.id}`, label: t("clearFilters") }
              : { href: "/categories", label: t("categories") }
          }
        />
      ) : (
        <ProductGrid products={listed} />
      )}
      {sheet ? (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-labelledby="sort-title">
          <button type="button" className="absolute inset-0 bg-ink/40" aria-label={t("close")} onClick={() => setSheet(false)} />
          <div className="absolute inset-x-0 bottom-0 rounded-t-3xl bg-surface p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
            <div className="mb-3 flex items-center justify-between">
              <h2 id="sort-title" className="text-lg font-semibold">
                {t("sort")}
              </h2>
              <button type="button" className="btn btn-line min-h-10" onClick={() => setSheet(false)}>
                {t("close")}
              </button>
            </div>
            <ul className="grid gap-2">
              {sorts.map((key) => (
                <li key={key}>
                  <button
                    type="button"
                    className={`btn w-full justify-between ${sort === key ? "btn-primary" : "btn-line"}`}
                    onClick={() => {
                      replace({ sort: key });
                      setSheet(false);
                    }}
                  >
                    {t(sortLabel[key])}
                    {sort === key ? <span aria-hidden="true">✓</span> : null}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
    </div>
  );
}
