"use client";

import Link from "next/link";
import { useEffect } from "react";
import { amountUntilFree, cartTotals, formatPrice, text } from "@/lib/store";
import { ProductArt } from "../product-art";
import { useShop } from "../shop-provider";
import { EmptyState, PageTitle, QtyStepper } from "../ui";

export function CartView() {
  const { lang, shop, products, cart, setQty, t, ready } = useShop();
  const totals = cartTotals(cart, products, shop);
  const untilFree = amountUntilFree(totals.subtotal, shop);

  useEffect(() => {
    document.title = t("cart");
  }, [t]);

  if (!ready) return <p className="text-muted">{t("loading")}</p>;

  if (totals.items.length === 0) {
    return (
      <div>
        <PageTitle title={t("cart")} />
        <EmptyState
          title={t("emptyCartTitle")}
          body={t("emptyCartBody")}
          action={{ href: "/categories", label: t("continue") }}
        />
      </div>
    );
  }

  return (
    <div className="pb-28 md:pb-0">
      <PageTitle title={t("cart")} subtitle={t("guestNote")} />
      <ul className="grid gap-3">
        {totals.items.map(({ product, qty, lineTotal }) => (
          <li key={product.id} className="grid grid-cols-[76px_1fr] gap-3 rounded-2xl border border-line bg-surface p-3">
            <Link href={`/p/${product.slug}`} className="overflow-hidden rounded-xl">
              <ProductArt category={product.category} id={product.id} icon={product.icon} mark="" className="aspect-square w-full" />
            </Link>
            <div>
              <Link href={`/p/${product.slug}`} className="font-semibold leading-snug">
                {text(product.name, lang)}
              </Link>
              <p className="mt-1 text-sm text-muted">{formatPrice(product.price, lang)}</p>
              <div className="mt-2 max-w-40">
                <QtyStepper qty={qty} max={product.stock} onChange={(next) => setQty(product.id, next)} />
              </div>
              <div className="mt-2 flex items-center justify-between gap-2">
                <button type="button" className="min-h-10 text-sm text-muted underline" onClick={() => setQty(product.id, 0)}>
                  {t("remove")}
                </button>
                <p className="font-semibold">{formatPrice(lineTotal, lang)}</p>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <section className="mt-4 rounded-2xl border border-line bg-surface p-4">
        <h2 className="font-semibold">{t("summary")}</h2>
        <dl className="mt-3 grid gap-2 text-sm">
          <div className="flex justify-between gap-3">
            <dt>{t("subtotal")}</dt>
            <dd>{formatPrice(totals.subtotal, lang)}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt>{t("delivery")}</dt>
            <dd>{totals.deliveryFee === 0 ? t("free") : formatPrice(totals.deliveryFee, lang)}</dd>
          </div>
          <div className="flex justify-between gap-3 border-t border-line pt-2 text-base font-semibold">
            <dt>{t("total")}</dt>
            <dd>{formatPrice(totals.total, lang)}</dd>
          </div>
        </dl>
        <p className="mt-3 text-sm text-muted">
          {untilFree > 0
            ? `${formatPrice(untilFree, lang)} ${t("freeDeliveryNeed")}`
            : t("freeDeliveryMet")}
        </p>
        <p className="text-sm text-muted">{text(shop.cityNote, lang)}</p>
        <Link href="/checkout" className="btn btn-primary mt-4 hidden w-full md:inline-flex">
          {t("checkout")}
        </Link>
      </section>
      <div
        className="fixed inset-x-0 z-30 border-t border-line bg-surface p-3 md:hidden"
        style={{ bottom: "calc(4.5rem + env(safe-area-inset-bottom))" }}
      >
        <Link href="/checkout" className="btn btn-primary w-full">
          {t("checkout")} · {formatPrice(totals.total, lang)}
        </Link>
      </div>
    </div>
  );
}
