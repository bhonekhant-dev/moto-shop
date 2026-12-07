"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { formatPrice } from "@/lib/store";
import { useShop } from "./shop-provider";

export function Price({
  amount,
  compareAt,
  size = "md",
}: {
  amount: number;
  compareAt?: number | null;
  size?: "md" | "lg";
}) {
  const { lang } = useShop();
  return (
    <p className={`flex flex-wrap items-baseline gap-x-2 ${size === "lg" ? "text-xl font-semibold leading-tight" : "text-base font-semibold leading-tight"}`}>
      <span>{formatPrice(amount, lang)}</span>
      {compareAt && compareAt > amount ? (
        <span className="text-sm font-normal whitespace-nowrap text-muted line-through">
          {formatPrice(compareAt, lang)}
        </span>
      ) : null}
    </p>
  );
}

export function QtyStepper({
  qty,
  max,
  onChange,
}: {
  qty: number;
  max: number;
  onChange: (qty: number) => void;
}) {
  const { t } = useShop();
  return (
    <div className="flex h-12 items-center justify-between rounded-xl border border-line bg-surface">
      <button
        type="button"
        className="grid h-12 w-12 place-items-center text-xl"
        onClick={() => onChange(qty - 1)}
        aria-label={t("decrease")}
      >
        −
      </button>
      <span className="min-w-8 text-center font-semibold tabular-nums" aria-live="polite">
        {qty}
      </span>
      <button
        type="button"
        className="grid h-12 w-12 place-items-center text-xl disabled:text-muted"
        onClick={() => onChange(qty + 1)}
        disabled={qty >= max}
        aria-label={t("increase")}
      >
        +
      </button>
    </div>
  );
}

export function CartControl({
  productId,
  qtyToAdd = 1,
}: {
  productId: string;
  qtyToAdd?: number;
}) {
  const { products, addToCart, setQty, qtyInCart, t } = useShop();
  const product = products.find((item) => item.id === productId);
  const qty = qtyInCart(productId);
  const [justAdded, setJustAdded] = useState(false);

  if (!product || product.stock <= 0) {
    return (
      <button type="button" className="btn btn-line w-full" disabled>
        {t("out")}
      </button>
    );
  }

  if (qty > 0) {
    return <QtyStepper qty={qty} max={product.stock} onChange={(next) => setQty(product.id, next)} />;
  }

  return (
    <button
      type="button"
      className="btn btn-primary w-full"
      onClick={() => {
        addToCart(product.id, qtyToAdd);
        setJustAdded(true);
        window.setTimeout(() => setJustAdded(false), 900);
      }}
    >
      {justAdded ? t("added") : t("add")}
    </button>
  );
}

export function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="rounded-2xl border border-dashed border-line bg-surface px-5 py-10 text-center">
      <svg viewBox="0 0 64 64" className="mx-auto mb-3 h-14 w-14" aria-hidden="true">
        <rect x="10" y="18" width="44" height="32" rx="6" fill="#efe6d6" stroke="#1c1915" strokeWidth="2" />
        <path d="M16 18l4-8h24l4 8" fill="none" stroke="#1c1915" strokeWidth="2" />
        <path d="M24 34h16" stroke="#9f2d1f" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">{body}</p>
      {action ? (
        <Link href={action.href} className="btn btn-primary mt-5 px-6">
          {action.label}
        </Link>
      ) : null}
    </div>
  );
}

export function SearchForm({ large = false }: { large?: boolean }) {
  const { t } = useShop();
  const id = useId();
  return (
    <form action="/search" role="search">
      <label className="sr-only" htmlFor={id}>
        {t("search")}
      </label>
      <div className="relative">
        <input
          id={id}
          name="q"
          type="search"
          enterKeyHint="search"
          placeholder={t("searchPlaceholder")}
          className={`field pr-14 ${large ? "min-h-14 text-base" : ""}`}
        />
        <button
          type="submit"
          className="absolute top-1 right-1 grid h-11 w-11 place-items-center rounded-lg text-ink"
          aria-label={t("search")}
        >
          <SearchIcon />
        </button>
      </div>
    </form>
  );
}

export function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16l4 4" strokeLinecap="round" />
    </svg>
  );
}

export function StockNote({ stock }: { stock: number }) {
  const { t } = useShop();
  if (stock <= 0) return <p className="text-sm font-medium text-accent">{t("out")}</p>;
  if (stock <= 3) return <p className="text-sm font-medium text-warn">{t("low")}</p>;
  return <p className="text-sm text-good">{t("inStock")}</p>;
}

export function PageTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <header className="mb-4">
      <h1 className="text-[1.65rem] leading-snug font-semibold">{title}</h1>
      {subtitle ? <p className="mt-1 text-sm text-muted">{subtitle}</p> : null}
    </header>
  );
}
