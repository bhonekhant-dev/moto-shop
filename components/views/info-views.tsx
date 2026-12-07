"use client";

import { useEffect } from "react";
import Link from "next/link";
import { categories } from "@/lib/categories";
import { text } from "@/lib/store";
import { CategoryGlyph } from "../product-art";
import { useShop } from "../shop-provider";
import { PageTitle } from "../ui";

export function AboutView() {
  const { shop, lang, t } = useShop();
  useEffect(() => {
    document.title = t("about");
  }, [t]);
  return (
    <article>
      <PageTitle title={t("about")} subtitle={shop.name[lang]} />
      <div className="whitespace-pre-line rounded-2xl border border-line bg-surface p-4 leading-relaxed">
        {text(shop.about, lang)}
      </div>
      <p className="mt-4 text-sm text-muted">{text(shop.cityNote, lang)}</p>
    </article>
  );
}

export function ContactView() {
  const { shop, lang, t } = useShop();
  useEffect(() => {
    document.title = t("contact");
  }, [t]);
  return (
    <div>
      <PageTitle title={t("contact")} subtitle={shop.name[lang]} />
      <div className="grid gap-3">
        <a href={`tel:${shop.phoneTel}`} className="btn btn-primary w-full">
          {t("call")} · {shop.phone}
        </a>
        <section className="rounded-2xl border border-line bg-surface p-4">
          <h2 className="text-sm font-semibold text-muted">{t("address")}</h2>
          <p className="mt-1">{text(shop.address, lang)}</p>
        </section>
        <section className="rounded-2xl border border-line bg-surface p-4">
          <h2 className="text-sm font-semibold text-muted">{t("hours")}</h2>
          <p className="mt-1">{text(shop.hours, lang)}</p>
        </section>
        <section className="rounded-2xl border border-line bg-surface p-4">
          <h2 className="text-sm font-semibold text-muted">{t("payment")}</h2>
          <p className="mt-1">{text(shop.payments.cod.detail, lang)}</p>
          <p className="mt-2 text-sm text-muted">{t("placeholderBanner")}</p>
        </section>
      </div>
    </div>
  );
}

export function CategoriesView() {
  const { lang, products, t } = useShop();
  useEffect(() => {
    document.title = t("categories");
  }, [t]);
  return (
    <div>
      <PageTitle title={t("categories")} />
      <ul className="grid gap-3">
        {categories.map((category) => {
          const count = products.filter((product) => product.category === category.id).length;
          return (
            <li key={category.id}>
              <Link href={`/c/${category.id}`} className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3">
                <CategoryGlyph category={category.id} />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{text(category.name, lang)}</span>
                  <span className="block text-sm text-muted">{text(category.blurb, lang)}</span>
                </span>
                <span className="text-sm text-muted">
                  {count} {t("items")}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
