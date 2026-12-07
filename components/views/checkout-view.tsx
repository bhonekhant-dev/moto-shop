"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { townships } from "@/lib/categories";
import { cartTotals, formatPhone, formatPrice, text, uniqueOrderId, validateCheckout } from "@/lib/store";
import type { CheckoutInput, FieldError, PaymentMethod } from "@/lib/types";
import { useShop } from "../shop-provider";
import { EmptyState, PageTitle } from "../ui";

const errorCopy: Record<FieldError, "errName" | "errPhone" | "errTownship" | "errAddress" | "errPayment" | "errAck"> = {
  name: "errName",
  phone: "errPhone",
  township: "errTownship",
  address: "errAddress",
  payment: "errPayment",
  ack: "errAck",
};

export function CheckoutView() {
  const { lang, shop, products, cart, orders, t, ready, placeOrder } = useShop();
  const router = useRouter();
  const totals = cartTotals(cart, products, shop);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<FieldError, FieldError>>>({});
  const [form, setForm] = useState<CheckoutInput>({
    name: "",
    phone: "",
    township: "",
    address: "",
    note: "",
    paymentMethod: "cod",
    acknowledged: false,
  });

  useEffect(() => {
    document.title = t("checkout");
  }, [t]);

  if (!ready || submitting) return <p className="text-muted">{t("loading")}</p>;

  if (totals.items.length === 0) {
    return (
      <EmptyState
        title={t("emptyCartTitle")}
        body={t("emptyCartBody")}
        action={{ href: "/categories", label: t("continue") }}
      />
    );
  }

  function update<K extends keyof CheckoutInput>(key: K, value: CheckoutInput[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const nextErrors = validateCheckout(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      const first = Object.keys(nextErrors)[0];
      document.getElementById(`field-${first}`)?.focus();
      return;
    }
    const township = townships.find((item) => item.id === form.township);
    const order = {
      id: uniqueOrderId(orders.map((item) => item.id)),
      createdAt: new Date().toISOString(),
      customer: {
        name: form.name.trim(),
        phone: formatPhone(form.phone),
        township: form.township,
        townshipLabel: township ? (lang === "my" ? township.my : township.en) : form.township,
        address: form.address.trim(),
        note: form.note.trim(),
      },
      lines: totals.items.map(({ product, qty }) => ({
        id: product.id,
        slug: product.slug,
        name: product.name,
        price: product.price,
        qty,
      })),
      subtotal: totals.subtotal,
      deliveryFee: totals.deliveryFee,
      total: totals.total,
      paymentMethod: form.paymentMethod as PaymentMethod,
    };
    setSubmitting(true);
    placeOrder(order);
    router.push(`/order/${order.id}`);
  }

  const methods: PaymentMethod[] = ["cod", "kbzpay", "wavepay"];

  return (
    <form onSubmit={submit} noValidate className="pb-8">
      <PageTitle title={t("checkout")} subtitle={t("guestNote")} />
      <section className="rounded-2xl border border-line bg-surface p-4">
        <h2 className="font-semibold">{t("yourDetails")}</h2>
        <div className="mt-3 grid gap-3">
          <Field label={t("name")} error={errors.name ? t(errorCopy[errors.name]) : ""} id="field-name">
            <input
              id="field-name"
              className="field"
              autoComplete="name"
              value={form.name}
              onChange={(event) => update("name", event.target.value)}
              required
            />
          </Field>
          <Field label={t("phone")} error={errors.phone ? t(errorCopy.phone) : ""} id="field-phone">
            <input
              id="field-phone"
              className="field"
              autoComplete="tel"
              inputMode="tel"
              placeholder="09 123 456 789"
              value={form.phone}
              onChange={(event) => update("phone", event.target.value)}
              required
            />
          </Field>
          <Field label={t("township")} error={errors.township ? t(errorCopy.township) : ""} id="field-township">
            <select
              id="field-township"
              className="field"
              value={form.township}
              onChange={(event) => update("township", event.target.value)}
              required
            >
              <option value="">{t("chooseTownship")}</option>
              {townships.map((township) => (
                <option key={township.id} value={township.id}>
                  {lang === "my" ? township.my : township.en}
                </option>
              ))}
            </select>
          </Field>
          <Field label={t("address")} error={errors.address ? t(errorCopy.address) : ""} id="field-address">
            <textarea
              id="field-address"
              className="field"
              autoComplete="street-address"
              value={form.address}
              onChange={(event) => update("address", event.target.value)}
              required
            />
          </Field>
          <Field label={t("note")} error="" id="field-note" hint={t("noteHint")}>
            <textarea
              id="field-note"
              className="field"
              value={form.note}
              onChange={(event) => update("note", event.target.value)}
            />
          </Field>
        </div>
      </section>

      <section className="mt-4">
        <h2 className="mb-2 font-semibold">{t("payment")}</h2>
        {errors.payment ? (
          <p id="field-payment" className="mb-2 text-sm text-accent">
            {t("errPayment")}
          </p>
        ) : null}
        <div className="grid gap-2" role="radiogroup" aria-label={t("payment")}>
          {methods.map((method) => {
            const payment = shop.payments[method];
            const selected = form.paymentMethod === method;
            return (
              <button
                key={method}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => update("paymentMethod", method)}
                className={`rounded-2xl border p-3 text-left ${selected ? "border-accent bg-surface ring-1 ring-accent" : "border-line bg-surface"}`}
              >
                <span className="flex items-start gap-3">
                  <span className={`mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full border ${selected ? "border-accent" : "border-line"}`}>
                    {selected ? <span className="h-2.5 w-2.5 rounded-full bg-accent" /> : null}
                  </span>
                  <span>
                    <span className="block font-semibold">{text(payment.title, lang)}</span>
                    <span className="mt-0.5 block text-sm text-muted">{text(payment.detail, lang)}</span>
                  </span>
                </span>
              </button>
            );
          })}
        </div>
        {form.paymentMethod === "kbzpay" || form.paymentMethod === "wavepay" ? (
          <div className="mt-3 rounded-2xl border border-warn bg-warn-bg p-3 text-sm">
            <p className="font-semibold text-warn">{t("placeholderBanner")}</p>
            <PlaceholderDetails method={form.paymentMethod} />
            <label className="mt-3 flex items-start gap-3">
              <input
                id="field-ack"
                type="checkbox"
                className="mt-1 h-5 w-5"
                checked={form.acknowledged}
                onChange={(event) => update("acknowledged", event.target.checked)}
              />
              <span>{t("ack")}</span>
            </label>
            {errors.ack ? <p className="mt-2 text-accent">{t("errAck")}</p> : null}
          </div>
        ) : null}
      </section>

      <section className="mt-4 rounded-2xl border border-line bg-surface p-4">
        <h2 className="font-semibold">{t("summary")}</h2>
        <ul className="mt-2 grid gap-1 text-sm">
          {totals.items.map(({ product, qty, lineTotal }) => (
            <li key={product.id} className="flex justify-between gap-3">
              <span>
                {text(product.name, lang)} × {qty}
              </span>
              <span>{formatPrice(lineTotal, lang)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-3 grid gap-1 border-t border-line pt-3 text-sm">
          <div className="flex justify-between">
            <dt>{t("delivery")}</dt>
            <dd>{totals.deliveryFee === 0 ? t("free") : formatPrice(totals.deliveryFee, lang)}</dd>
          </div>
          <div className="flex justify-between text-base font-semibold">
            <dt>{t("total")}</dt>
            <dd>{formatPrice(totals.total, lang)}</dd>
          </div>
        </dl>
        <button type="submit" className="btn btn-primary mt-4 w-full">
          {t("placeOrder")}
        </button>
      </section>
    </form>
  );
}

function Field({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  error: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block" htmlFor={id}>
      <span className="mb-1 block text-sm font-medium">{label}</span>
      {children}
      {hint ? <span className="mt-1 block text-sm text-muted">{hint}</span> : null}
      {error ? <span className="mt-1 block text-sm text-accent">{error}</span> : null}
    </label>
  );
}

function PlaceholderDetails({ method }: { method: "kbzpay" | "wavepay" }) {
  const { shop, lang, t } = useShop();
  const payment = shop.payments[method];
  return (
    <div className="mt-2 whitespace-pre-line leading-relaxed">
      <p>
        {t("accountName")}: {payment.accountName}
      </p>
      <p>
        {t("accountPhone")}: {payment.accountPhone}
      </p>
      <p className="mt-2 font-medium">{t("steps")}</p>
      <p>{text(payment.steps, lang)}</p>
    </div>
  );
}
