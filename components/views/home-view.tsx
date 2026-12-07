"use client";

import Link from "next/link";
import { useEffect } from "react";
import { categories } from "@/lib/categories";
import { formatPrice, text } from "@/lib/store";
import { CategoryGlyph } from "../product-art";
import { ProductGrid } from "../product-card";
import { useShop } from "../shop-provider";
import { SearchForm } from "../ui";

export function HomeView() {
  const { lang, shop, products, t } = useShop();
  useEffect(() => {
    document.title = `${shop.name[lang]} · ${text(shop.tagline, lang)}`;
  }, [shop, lang]);

  const featured = products.filter((product) => product.featured);
  const shelf = (featured.length >= 4 ? featured : products).slice(0, 8);
  const fee = formatPrice(shop.deliveryFee, lang);
  const freeFrom = formatPrice(shop.freeDeliveryOver, lang);
  const chips =
    lang === "my"
      ? [t("codShort"), `ပို့ခ ${fee}`, `${freeFrom} အထက် ပို့ခအခမဲ့`]
      : [t("codShort"), `Delivery ${fee}`, `Free delivery from ${freeFrom}`];

  return (
    <div>
      <h1 className="text-[1.45rem] leading-snug font-semibold">{text(shop.tagline, lang)}</h1>
      <p className="mt-1 text-sm text-muted">{text(shop.cityNote, lang)}</p>
      <div className="mt-4 md:hidden">
        <SearchForm large />
      </div>
      <ul className="mt-4 flex flex-wrap gap-2">
        {chips.map((chip) => (
          <li
            key={chip}
            className="inline-flex min-h-10 items-center rounded-full border border-line bg-surface px-3 text-sm"
          >
            {chip}
          </li>
        ))}
      </ul>
      <section className="mt-6">
        <h2 className="mb-3 text-lg font-semibold">{t("categories")}</h2>
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {categories.map((category) => (
            <li key={category.id}>
              <Link
                href={`/c/${category.id}`}
                className="flex min-h-24 items-center gap-3 rounded-2xl border border-line bg-surface p-3"
              >
                <CategoryGlyph category={category.id} />
                <span>
                  <span className="block font-semibold leading-tight">{text(category.name, lang)}</span>
                  <span className="mt-0.5 block text-xs leading-snug text-muted">{text(category.blurb, lang)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section className="mt-8">
        <h2 className="mb-3 text-lg font-semibold">{t("popular")}</h2>
        <ProductGrid products={shelf} />
      </section>
    </div>
  );
}
