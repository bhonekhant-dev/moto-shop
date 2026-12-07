"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { createBrowserStore } from "@/lib/browser-store";
import { categories, fitments } from "@/lib/categories";
import { baseProducts, baseShop } from "@/lib/catalog";
import { formatPrice, isProductList, isShopSettings, slugify, text } from "@/lib/store";
import type { Localized, Product, ShopSettings } from "@/lib/types";
import { useShop } from "../shop-provider";
import { PageTitle } from "../ui";

const adminLock = createBrowserStore("moto-shop-admin", false, (raw) => JSON.parse(raw) === true, "session");

function sameJson(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

function download(filename: string, data: unknown) {
  const blob = new Blob([`${JSON.stringify(data, null, 2)}\n`], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function AdminView() {
  const { t, lang, shop, products, ready, saveDraft, clearDraft } = useShop();
  const unlocked = useSyncExternalStore(adminLock.subscribe, adminLock.getSnapshot, adminLock.getServerSnapshot);
  const [passcode, setPasscode] = useState("");
  const [passError, setPassError] = useState(false);
  const [tab, setTab] = useState<"shop" | "products">("products");
  const [shopForm, setShopForm] = useState<ShopSettings>(shop);
  const [list, setList] = useState<Product[]>(products);
  const [query, setQuery] = useState("");
  const [editor, setEditor] = useState<Product | null>(null);
  const [message, setMessage] = useState("");
  const [seenReady, setSeenReady] = useState(false);
  if (ready && !seenReady) {
    setSeenReady(true);
    setShopForm(shop);
    setList(products);
  }

  useEffect(() => {
    document.title = t("admin");
  }, [t]);

  function persist(nextShop: ShopSettings, nextList: Product[]) {
    saveDraft({
      shop: sameJson(nextShop, baseShop) ? null : nextShop,
      products: sameJson(nextList, baseProducts) ? null : nextList,
    });
    setMessage(t("savedBrowser"));
  }

  async function saveServer() {
    persist(shopForm, list);
    try {
      const response = await fetch("/api/catalog", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ shop: shopForm, products: list }),
      });
      const data = (await response.json().catch(() => ({}))) as { problems?: string[] };
      if (response.status === 403) {
        setMessage(t("serverReadOnly"));
        return;
      }
      if (!response.ok) {
        setMessage(data.problems?.slice(0, 3).join(" ") || t("saveFailed"));
        return;
      }
      clearDraft();
      setMessage(t("savedServer"));
      window.location.reload();
    } catch {
      setMessage(t("saveFailed"));
    }
  }

  function saveProduct(product: Product) {
    if (!product.name.my.trim() || !product.name.en.trim()) {
      setMessage(t("errName"));
      return;
    }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(product.slug)) {
      setMessage(t("badSlug"));
      return;
    }
    if (list.some((item) => item.slug === product.slug && item.id !== product.id)) {
      setMessage(t("duplicateSlug"));
      return;
    }
    const next = list.some((item) => item.id === product.id)
      ? list.map((item) => (item.id === product.id ? product : item))
      : [product, ...list];
    setList(next);
    setEditor(null);
    persist(shopForm, next);
  }

  function removeProduct(id: string) {
    const next = list.filter((item) => item.id !== id);
    setList(next);
    setEditor(null);
    persist(shopForm, next);
  }

  async function importFile(file: File) {
    try {
      const data = JSON.parse(await file.text()) as unknown;
      if (isProductList(data)) {
        setList(data);
        persist(shopForm, data);
        setMessage(t("importOk"));
        return;
      }
      if (isShopSettings(data)) {
        setShopForm(data);
        persist(data, list);
        setMessage(t("importOk"));
        return;
      }
      if (
        data &&
        typeof data === "object" &&
        isShopSettings((data as { shop?: unknown }).shop) &&
        isProductList((data as { products?: unknown }).products)
      ) {
        const bundle = data as { shop: ShopSettings; products: Product[] };
        setShopForm(bundle.shop);
        setList(bundle.products);
        persist(bundle.shop, bundle.products);
        setMessage(t("importOk"));
        return;
      }
      setMessage(t("importBad"));
    } catch {
      setMessage(t("importBad"));
    }
  }

  if (!ready) return <p className="text-muted">{t("loading")}</p>;

  if (!unlocked) {
    return (
      <div>
        <PageTitle title={t("admin")} subtitle={t("adminLock")} />
        <form
          className="max-w-sm rounded-2xl border border-line bg-surface p-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (passcode.trim() === shop.adminPasscode) {
              adminLock.set(true);
              setPassError(false);
            } else {
              setPassError(true);
            }
          }}
        >
          <label className="block text-sm font-medium" htmlFor="passcode">
            {t("passcode")}
          </label>
          <input
            id="passcode"
            type="password"
            className="field mt-1"
            value={passcode}
            onChange={(event) => setPasscode(event.target.value)}
            autoComplete="current-password"
          />
          {passError ? <p className="mt-2 text-sm text-accent">{t("badPasscode")}</p> : null}
          <button type="submit" className="btn btn-primary mt-3 w-full">
            {t("unlock")}
          </button>
        </form>
      </div>
    );
  }

  const visible = list.filter((product) => {
    const hay = `${product.name.my} ${product.name.en} ${product.brand} ${product.slug}`.toLowerCase();
    return hay.includes(query.trim().toLowerCase());
  });

  return (
    <div className="pb-8">
      <PageTitle title={t("admin")} subtitle={t("adminIntro")} />
      <p className="mb-3 text-sm text-warn" aria-live="polite">
        {message}
      </p>
      <div className="mb-4 flex flex-wrap gap-2">
        <button type="button" className={`btn ${tab === "products" ? "btn-primary" : "btn-line"}`} onClick={() => setTab("products")}>
          {t("productsTab")}
        </button>
        <button type="button" className={`btn ${tab === "shop" ? "btn-primary" : "btn-line"}`} onClick={() => setTab("shop")}>
          {t("shopTab")}
        </button>
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        <button type="button" className="btn btn-line" onClick={() => persist(shopForm, list)}>
          {t("saveBrowser")}
        </button>
        <button type="button" className="btn btn-primary" onClick={saveServer}>
          {t("saveServer")}
        </button>
        <button type="button" className="btn btn-line" onClick={() => download("products.json", list)}>
          products.json
        </button>
        <button type="button" className="btn btn-line" onClick={() => download("shop.json", shopForm)}>
          shop.json
        </button>
        <label className="btn btn-line cursor-pointer">
          {t("importJson")}
          <input
            type="file"
            accept="application/json"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void importFile(file);
              event.target.value = "";
            }}
          />
        </label>
        <button
          type="button"
          className="btn btn-line"
          onClick={() => {
            if (!window.confirm(t("discardConfirm"))) return;
            clearDraft();
            setShopForm(baseShop);
            setList(baseProducts);
            setMessage(t("discard"));
          }}
        >
          {t("discard")}
        </button>
        <button
          type="button"
          className="btn btn-line"
          onClick={() => adminLock.set(false)}
        >
          {t("lockout")}
        </button>
      </div>

      {tab === "shop" ? (
        <ShopForm form={shopForm} onChange={setShopForm} />
      ) : (
        <div>
          <div className="mb-3 flex gap-2">
            <input
              className="field"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t("searchPlaceholder")}
              aria-label={t("search")}
            />
            <button
              type="button"
              className="btn btn-primary shrink-0"
              onClick={() => {
                const id = `part-${Date.now().toString(36)}`;
                setEditor({
                  id,
                  slug: id,
                  category: "accessories",
                  brand: shopForm.name.en || "Moto Shop",
                  name: { my: "", en: "" },
                  description: { my: "", en: "" },
                  price: 0,
                  compareAt: null,
                  stock: 1,
                  featured: false,
                  fitment: ["universal"],
                  specs: [],
                  mark: "",
                  icon: "generic",
                });
              }}
            >
              {t("addProduct")}
            </button>
          </div>
          {visible.length === 0 ? <p className="text-muted">{t("noProductsAdmin")}</p> : null}
          <ul className="grid gap-2">
            {visible.map((product) => (
              <li key={product.id}>
                <button
                  type="button"
                  className="flex w-full items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-3 py-3 text-left"
                  onClick={() => setEditor(product)}
                >
                  <span className="min-w-0">
                    <span className="block font-semibold leading-snug">{text(product.name, lang) || product.slug}</span>
                    <span className="block text-sm text-muted">
                      {product.brand} · {product.stock}
                    </span>
                  </span>
                  <span className="shrink-0 text-sm font-semibold">{formatPrice(product.price, lang)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {editor ? (
        <EditorPanel
          product={editor}
          onClose={() => setEditor(null)}
          onSave={saveProduct}
          onRemove={() => removeProduct(editor.id)}
          isNew={!list.some((item) => item.id === editor.id)}
        />
      ) : null}
    </div>
  );
}

function ShopForm({
  form,
  onChange,
}: {
  form: ShopSettings;
  onChange: (shop: ShopSettings) => void;
}) {
  const { t } = useShop();
  function patch(partial: Partial<ShopSettings>) {
    onChange({ ...form, ...partial });
  }
  return (
    <div className="grid gap-4">
      <Pair label={t("name")} value={form.name} onChange={(name) => patch({ name })} />
      <Pair label={t("tagline")} value={form.tagline} onChange={(tagline) => patch({ tagline })} />
      <Pair label={t("aboutText")} value={form.about} onChange={(about) => patch({ about })} multiline />
      <label className="block text-sm font-medium">
        {t("phone")}
        <input className="field mt-1" value={form.phone} onChange={(event) => patch({ phone: event.target.value })} />
      </label>
      <label className="block text-sm font-medium">
        {t("phoneTel")}
        <input className="field mt-1" value={form.phoneTel} onChange={(event) => patch({ phoneTel: event.target.value })} />
      </label>
      <Pair label={t("address")} value={form.address} onChange={(address) => patch({ address })} />
      <Pair label={t("hours")} value={form.hours} onChange={(hours) => patch({ hours })} />
      <Pair label={t("delivery")} value={form.cityNote} onChange={(cityNote) => patch({ cityNote })} />
      <label className="block text-sm font-medium">
        {t("deliveryFee")}
        <input
          className="field mt-1"
          inputMode="numeric"
          value={form.deliveryFee}
          onChange={(event) => patch({ deliveryFee: Number(event.target.value) || 0 })}
        />
      </label>
      <label className="block text-sm font-medium">
        {t("freeOver")}
        <input
          className="field mt-1"
          inputMode="numeric"
          value={form.freeDeliveryOver}
          onChange={(event) => patch({ freeDeliveryOver: Number(event.target.value) || 0 })}
        />
      </label>
      <label className="block text-sm font-medium">
        {t("newPasscode")}
        <input
          className="field mt-1"
          value={form.adminPasscode}
          onChange={(event) => patch({ adminPasscode: event.target.value })}
        />
      </label>
      <PayFields
        title="KBZ Pay"
        value={form.payments.kbzpay}
        onChange={(kbzpay) => patch({ payments: { ...form.payments, kbzpay } })}
      />
      <PayFields
        title="Wave Pay"
        value={form.payments.wavepay}
        onChange={(wavepay) => patch({ payments: { ...form.payments, wavepay } })}
      />
      <div className="rounded-2xl border border-line bg-surface p-3">
        <p className="text-sm font-medium">{t("codShort")}</p>
        <Pair
          label={t("name")}
          value={form.payments.cod.title}
          onChange={(title) => patch({ payments: { ...form.payments, cod: { ...form.payments.cod, title } } })}
        />
        <div className="mt-3">
          <Pair
            label={t("descMy")}
            value={form.payments.cod.detail}
            onChange={(detail) => patch({ payments: { ...form.payments, cod: { ...form.payments.cod, detail } } })}
            multiline
          />
        </div>
      </div>
      <p className="text-sm text-muted">{t("unsaved")}</p>
    </div>
  );
}

function PayFields({
  title,
  value,
  onChange,
}: {
  title: string;
  value: ShopSettings["payments"]["kbzpay"];
  onChange: (value: ShopSettings["payments"]["kbzpay"]) => void;
}) {
  const { t } = useShop();
  return (
    <div className="rounded-2xl border border-line bg-surface p-3">
      <p className="font-semibold">{title}</p>
      <div className="mt-3 grid gap-3">
        <Pair label={t("name")} value={value.title} onChange={(next) => onChange({ ...value, title: next })} />
        <Pair label={t("descMy")} value={value.detail} onChange={(detail) => onChange({ ...value, detail })} multiline />
        <label className="block text-sm font-medium">
          {t("accountName")}
          <input className="field mt-1" value={value.accountName} onChange={(event) => onChange({ ...value, accountName: event.target.value })} />
        </label>
        <label className="block text-sm font-medium">
          {t("accountPhone")}
          <input className="field mt-1" value={value.accountPhone} onChange={(event) => onChange({ ...value, accountPhone: event.target.value })} />
        </label>
        <Pair label={t("steps")} value={value.steps} onChange={(steps) => onChange({ ...value, steps })} multiline />
      </div>
    </div>
  );
}

function Pair({
  label,
  value,
  onChange,
  multiline = false,
}: {
  label: string;
  value: Localized;
  onChange: (value: Localized) => void;
  multiline?: boolean;
}) {
  const { t } = useShop();
  const Tag = multiline ? "textarea" : "input";
  return (
    <fieldset className="grid gap-2">
      <legend className="text-sm font-medium">{label}</legend>
      <label className="block text-sm text-muted">
        {t("nameMy")}
        <Tag className="field mt-1" value={value.my} onChange={(event) => onChange({ ...value, my: event.target.value })} />
      </label>
      <label className="block text-sm text-muted">
        {t("nameEn")}
        <Tag className="field mt-1" value={value.en} onChange={(event) => onChange({ ...value, en: event.target.value })} />
      </label>
    </fieldset>
  );
}

function EditorPanel({
  product,
  onClose,
  onSave,
  onRemove,
  isNew,
}: {
  product: Product;
  onClose: () => void;
  onSave: (product: Product) => void;
  onRemove: () => void;
  isNew: boolean;
}) {
  const { t, lang } = useShop();
  const [draft, setDraft] = useState(product);

  function patch(partial: Partial<Product>) {
    setDraft((current) => ({ ...current, ...partial }));
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-paper">
      <div className="mx-auto min-h-dvh max-w-5xl px-4 pt-4 pb-10">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">{isNew ? t("addProduct") : t("editProduct")}</h2>
          <button type="button" className="btn btn-line" onClick={onClose}>
            {t("close")}
          </button>
        </div>
        <div className="grid gap-3">
          <label className="block text-sm font-medium">
            {t("nameMy")}
            <input className="field mt-1" value={draft.name.my} onChange={(event) => patch({ name: { ...draft.name, my: event.target.value } })} />
          </label>
          <label className="block text-sm font-medium">
            {t("nameEn")}
            <input
              className="field mt-1"
              value={draft.name.en}
              onChange={(event) => {
                const en = event.target.value;
                patch({
                  name: { ...draft.name, en },
                  slug: isNew ? slugify(en) : draft.slug,
                });
              }}
            />
          </label>
          <label className="block text-sm font-medium">
            {t("slug")}
            <input className="field mt-1" value={draft.slug} onChange={(event) => patch({ slug: event.target.value.trim() })} />
          </label>
          <label className="block text-sm font-medium">
            {t("brand")}
            <input className="field mt-1" value={draft.brand} onChange={(event) => patch({ brand: event.target.value })} />
          </label>
          <label className="block text-sm font-medium">
            {t("categories")}
            <select className="field mt-1" value={draft.category} onChange={(event) => patch({ category: event.target.value })}>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {text(category.name, lang)}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-medium">
            {t("price")}
            <input
              className="field mt-1"
              inputMode="numeric"
              value={draft.price}
              onChange={(event) => patch({ price: Number(event.target.value) || 0 })}
            />
          </label>
          <label className="block text-sm font-medium">
            {t("compareAt")}
            <input
              className="field mt-1"
              inputMode="numeric"
              value={draft.compareAt ?? ""}
              onChange={(event) => {
                const raw = event.target.value.trim();
                patch({ compareAt: raw === "" ? null : Number(raw) || 0 });
              }}
            />
          </label>
          <label className="block text-sm font-medium">
            {t("stock")}
            <input
              className="field mt-1"
              inputMode="numeric"
              value={draft.stock}
              onChange={(event) => patch({ stock: Math.max(0, Math.floor(Number(event.target.value) || 0)) })}
            />
          </label>
          <label className="block text-sm font-medium">
            {t("mark")}
            <input className="field mt-1" value={draft.mark} onChange={(event) => patch({ mark: event.target.value })} />
          </label>
          <label className="flex min-h-12 items-center gap-3 text-sm font-medium">
            <input
              type="checkbox"
              className="h-5 w-5"
              checked={draft.featured}
              onChange={(event) => patch({ featured: event.target.checked })}
            />
            {t("featured")}
          </label>
          <label className="block text-sm font-medium">
            {t("descMy")}
            <textarea className="field mt-1" value={draft.description.my} onChange={(event) => patch({ description: { ...draft.description, my: event.target.value } })} />
          </label>
          <label className="block text-sm font-medium">
            {t("descEn")}
            <textarea className="field mt-1" value={draft.description.en} onChange={(event) => patch({ description: { ...draft.description, en: event.target.value } })} />
          </label>
          <fieldset>
            <legend className="text-sm font-medium">{t("fitment")}</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {fitments.map((fitment) => {
                const checked = draft.fitment.includes(fitment.id);
                return (
                  <label key={fitment.id} className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-3 text-sm ${checked ? "border-ink bg-ink text-white" : "border-line bg-surface"}`}>
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={checked}
                      onChange={() => {
                        patch({
                          fitment: checked
                            ? draft.fitment.filter((id) => id !== fitment.id)
                            : [...draft.fitment, fitment.id],
                        });
                      }}
                    />
                    {lang === "my" ? fitment.my : fitment.en}
                  </label>
                );
              })}
            </div>
          </fieldset>
          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-sm font-medium">{t("specs")}</p>
              <button
                type="button"
                className="btn btn-line min-h-10"
                onClick={() =>
                  patch({
                    specs: [...draft.specs, { label: { my: "", en: "" }, value: "" }],
                  })
                }
              >
                {t("addSpec")}
              </button>
            </div>
            <div className="grid gap-2">
              {draft.specs.map((spec, index) => (
                <div key={index} className="grid gap-2 rounded-xl border border-line p-2">
                  <input
                    className="field"
                    value={spec.label.my}
                    placeholder={t("nameMy")}
                    onChange={(event) => {
                      const specs = draft.specs.slice();
                      specs[index] = { ...spec, label: { ...spec.label, my: event.target.value } };
                      patch({ specs });
                    }}
                  />
                  <input
                    className="field"
                    value={spec.label.en}
                    placeholder={t("nameEn")}
                    onChange={(event) => {
                      const specs = draft.specs.slice();
                      specs[index] = { ...spec, label: { ...spec.label, en: event.target.value } };
                      patch({ specs });
                    }}
                  />
                  <input
                    className="field"
                    value={spec.value}
                    placeholder={t("specLabel")}
                    onChange={(event) => {
                      const specs = draft.specs.slice();
                      specs[index] = { ...spec, value: event.target.value };
                      patch({ specs });
                    }}
                  />
                  <button
                    type="button"
                    className="min-h-10 text-left text-sm text-accent"
                    onClick={() => patch({ specs: draft.specs.filter((_, specIndex) => specIndex !== index) })}
                  >
                    {t("remove")}
                  </button>
                </div>
              ))}
            </div>
          </div>
          <button type="button" className="btn btn-primary w-full" onClick={() => onSave(draft)}>
            {t("saveProduct")}
          </button>
          {isNew ? null : (
            <button type="button" className="btn btn-line w-full" onClick={onRemove}>
              {t("hideProduct")}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
