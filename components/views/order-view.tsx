"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatPrice, text } from "@/lib/store";
import { useShop } from "../shop-provider";
import { EmptyState, PageTitle } from "../ui";

function formatWhen(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function OrderView({ id }: { id: string }) {
  const { orders, ready, t, lang, shop } = useShop();
  const [copied, setCopied] = useState(false);
  const order = ready ? (orders.find((item) => item.id === id) ?? null) : undefined;

  useEffect(() => {
    document.title = order ? `${order.id}` : t("orderMissing");
  }, [order, t]);

  if (order === undefined) {
    return <p className="text-muted">{t("loading")}</p>;
  }

  if (!order) {
    return (
      <EmptyState
        title={t("orderMissing")}
        body={t("orderMissingBody")}
        action={{ href: "/orders", label: t("seeOrders") }}
      />
    );
  }

  const payment = shop.payments[order.paymentMethod];

  return (
    <div>
      <p className="text-sm font-semibold text-good">{t("orderPlaced")}</p>
      <PageTitle title={order.id} subtitle={t("orderNumber")} />
      <button
        type="button"
        className="btn btn-line mb-4"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(order.id);
            setCopied(true);
          } catch {
            setCopied(false);
          }
        }}
      >
        {copied ? t("added") : order.id}
      </button>
      <p className="text-sm text-muted">
        {t("placedOn")}: {formatWhen(order.createdAt)}
      </p>
      <div className="mt-4 rounded-2xl border border-line bg-warn-bg p-4 text-sm leading-relaxed">
        <p>{t("orderSaved")}</p>
        {order.paymentMethod === "cod" ? <p className="mt-2 font-medium">{t("codNext")}</p> : null}
        {order.paymentMethod !== "cod" ? (
          <div className="mt-2 whitespace-pre-line">
            <p className="font-semibold">{t("placeholderBanner")}</p>
            <p className="mt-2">
              {t("accountName")}: {payment && "accountName" in payment ? payment.accountName : ""}
            </p>
            <p>
              {t("accountPhone")}: {payment && "accountPhone" in payment ? payment.accountPhone : ""}
            </p>
            <p className="mt-2">{payment ? text(payment.detail, lang) : ""}</p>
            {payment && "steps" in payment ? <p className="mt-2">{text(payment.steps, lang)}</p> : null}
          </div>
        ) : null}
      </div>
      <section className="mt-4 rounded-2xl border border-line bg-surface p-4">
        <h2 className="font-semibold">{t("deliveryTo")}</h2>
        <p className="mt-2">{order.customer.name}</p>
        <p>{order.customer.phone}</p>
        <p>
          {order.customer.townshipLabel}
          {order.customer.address ? ` · ${order.customer.address}` : ""}
        </p>
        {order.customer.note ? <p className="mt-1 text-sm text-muted">{order.customer.note}</p> : null}
      </section>
      <section className="mt-4 rounded-2xl border border-line bg-surface p-4">
        <h2 className="font-semibold">{t("summary")}</h2>
        <ul className="mt-2 grid gap-2 text-sm">
          {order.lines.map((line) => (
            <li key={line.id} className="flex justify-between gap-3">
              <Link href={`/p/${line.slug}`} className="underline decoration-line underline-offset-4">
                {text(line.name, lang)} × {line.qty}
              </Link>
              <span>{formatPrice(line.price * line.qty, lang)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-3 grid gap-1 border-t border-line pt-3 text-sm">
          <div className="flex justify-between">
            <dt>{t("delivery")}</dt>
            <dd>{order.deliveryFee === 0 ? t("free") : formatPrice(order.deliveryFee, lang)}</dd>
          </div>
          <div className="flex justify-between text-base font-semibold">
            <dt>{t("total")}</dt>
            <dd>{formatPrice(order.total, lang)}</dd>
          </div>
        </dl>
      </section>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <Link href="/orders" className="btn btn-line">
          {t("seeOrders")}
        </Link>
        <Link href="/" className="btn btn-primary">
          {t("backToShop")}
        </Link>
      </div>
    </div>
  );
}

export function OrdersView() {
  const { orders, ready, t, lang } = useShop();
  useEffect(() => {
    document.title = t("yourOrders");
  }, [t]);
  if (!ready) return <p className="text-muted">{t("loading")}</p>;
  return (
    <div>
      <PageTitle title={t("yourOrders")} subtitle={t("orderSaved")} />
      {orders.length === 0 ? (
        <EmptyState title={t("noOrders")} body={t("noOrdersBody")} action={{ href: "/categories", label: t("continue") }} />
      ) : (
        <ul className="grid gap-3">
          {orders.map((order) => (
            <li key={order.id}>
              <Link href={`/order/${order.id}`} className="block rounded-2xl border border-line bg-surface p-4">
                <span className="block text-lg font-semibold">{order.id}</span>
                <span className="mt-1 block text-sm text-muted">{formatWhen(order.createdAt)}</span>
                <span className="mt-1 block font-medium">{formatPrice(order.total, lang)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
