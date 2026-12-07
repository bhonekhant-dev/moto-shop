import type {
  BrowserDraft,
  CartLine,
  CheckoutErrors,
  CheckoutInput,
  Lang,
  Localized,
  Product,
  ShopSettings,
  SortKey,
} from "./types";

export function text(value: Localized, lang: Lang): string {
  const picked = value[lang]?.trim();
  return picked || value.my || value.en;
}

export function formatPrice(amount: number, lang: Lang): string {
  const n = Math.round(amount).toLocaleString("en-US");
  return lang === "my" ? `${n} ကျပ်` : `MMK ${n}`;
}

export function normalizePhone(input: string): string {
  let digits = input.replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) digits = digits.slice(1);
  if (digits.startsWith("959")) digits = `0${digits.slice(2)}`;
  return digits;
}

export function isMyanmarMobile(input: string): boolean {
  return /^09\d{7,9}$/.test(normalizePhone(input));
}

export function formatPhone(input: string): string {
  const d = normalizePhone(input);
  if (d.length === 11) {
    return `${d.slice(0, 2)} ${d.slice(2, 5)} ${d.slice(5, 8)} ${d.slice(8)}`;
  }
  if (d.length === 10) {
    return `${d.slice(0, 2)} ${d.slice(2, 5)} ${d.slice(5)}`;
  }
  if (d.length === 9) {
    return `${d.slice(0, 2)} ${d.slice(2, 5)} ${d.slice(5)}`;
  }
  return input.trim();
}

export function searchProducts(
  products: Product[],
  query: string,
  labels?: {
    category?: (id: string) => string;
    fitment?: (id: string) => string;
  },
): Product[] {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return [];
  return products.filter((product) => {
    const hay = [
      product.name.my,
      product.name.en,
      product.brand,
      product.category,
      product.mark,
      product.icon,
      product.description.my,
      product.description.en,
      labels?.category?.(product.category) ?? "",
      ...product.fitment.map((id) => `${id} ${labels?.fitment?.(id) ?? ""}`),
      ...product.specs.flatMap((spec) => [
        spec.label.my,
        spec.label.en,
        spec.value,
      ]),
    ]
      .join(" ")
      .toLowerCase();
    return terms.every((term) => hay.includes(term));
  });
}

export function filterProducts(
  products: Product[],
  options: {
    category?: string;
    brands?: string[];
    inStock?: boolean;
    sort?: SortKey;
    lang?: Lang;
  },
): Product[] {
  let list = products.slice();
  if (options.category) {
    list = list.filter((product) => product.category === options.category);
  }
  if (options.brands && options.brands.length > 0) {
    const wanted = new Set(options.brands.map((brand) => brand.toLowerCase()));
    list = list.filter((product) => wanted.has(product.brand.toLowerCase()));
  }
  if (options.inStock) list = list.filter((product) => product.stock > 0);
  const lang = options.lang ?? "my";
  const sort = options.sort ?? "featured";
  list.sort((a, b) => {
    if (sort === "price-asc") return a.price - b.price || a.name[lang].localeCompare(b.name[lang]);
    if (sort === "price-desc") return b.price - a.price || a.name[lang].localeCompare(b.name[lang]);
    if (sort === "name") return a.name[lang].localeCompare(b.name[lang]);
    return Number(b.featured) - Number(a.featured) || a.name.en.localeCompare(b.name.en);
  });
  return list;
}

export function brandsIn(products: Product[], category?: string): string[] {
  const list = category
    ? products.filter((product) => product.category === category)
    : products;
  return [...new Set(list.map((product) => product.brand))].sort((a, b) =>
    a.localeCompare(b),
  );
}

export type CartItem = {
  product: Product;
  qty: number;
  lineTotal: number;
};

export function cartTotals(
  lines: CartLine[],
  products: Product[],
  shop: Pick<ShopSettings, "deliveryFee" | "freeDeliveryOver">,
): { items: CartItem[]; subtotal: number; deliveryFee: number; total: number } {
  const items: CartItem[] = [];
  for (const line of lines) {
    const product = products.find((item) => item.id === line.id);
    if (!product || product.stock <= 0) continue;
    const qty = Math.min(Math.max(0, Math.floor(line.qty)), product.stock);
    if (qty <= 0) continue;
    items.push({ product, qty, lineTotal: product.price * qty });
  }
  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const deliveryFee =
    subtotal <= 0 || subtotal >= shop.freeDeliveryOver ? 0 : shop.deliveryFee;
  return { items, subtotal, deliveryFee, total: subtotal + deliveryFee };
}

export function amountUntilFree(
  subtotal: number,
  shop: Pick<ShopSettings, "freeDeliveryOver">,
): number {
  if (subtotal <= 0 || subtotal >= shop.freeDeliveryOver) return 0;
  return shop.freeDeliveryOver - subtotal;
}

export function validateCheckout(input: CheckoutInput): CheckoutErrors {
  const errors: CheckoutErrors = {};
  if (input.name.trim().length < 2) errors.name = "name";
  if (!isMyanmarMobile(input.phone)) errors.phone = "phone";
  if (!input.township.trim()) errors.township = "township";
  if (input.address.trim().length < 4) errors.address = "address";
  if (
    input.paymentMethod !== "cod" &&
    input.paymentMethod !== "kbzpay" &&
    input.paymentMethod !== "wavepay"
  ) {
    errors.payment = "payment";
  }
  if (
    (input.paymentMethod === "kbzpay" || input.paymentMethod === "wavepay") &&
    !input.acknowledged
  ) {
    errors.ack = "ack";
  }
  return errors;
}

export function orderId(now = Date.now()): string {
  return `MS-${Math.floor(now).toString(36).toUpperCase().slice(-6)}`;
}

export function uniqueOrderId(existing: string[], now = Date.now()): string {
  let id = orderId(now);
  let bump = 0;
  while (existing.includes(id)) {
    bump += 1;
    id = orderId(now + bump);
  }
  return id;
}

export function slugify(input: string): string {
  const slug = input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return slug || `part-${Date.now().toString(36)}`;
}

export function emptyDraft(): BrowserDraft {
  return { shop: null, products: null };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isLocalized(value: unknown): value is Localized {
  return (
    isRecord(value) &&
    typeof value.my === "string" &&
    typeof value.en === "string"
  );
}

export function isProduct(value: unknown): value is Product {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "string" &&
    typeof value.slug === "string" &&
    typeof value.category === "string" &&
    typeof value.brand === "string" &&
    isLocalized(value.name) &&
    isLocalized(value.description) &&
    typeof value.price === "number" &&
    (value.compareAt === null || typeof value.compareAt === "number") &&
    typeof value.stock === "number" &&
    typeof value.featured === "boolean" &&
    Array.isArray(value.fitment) &&
    value.fitment.every((item) => typeof item === "string") &&
    Array.isArray(value.specs) &&
    value.specs.every(
      (spec) =>
        isRecord(spec) && isLocalized(spec.label) && typeof spec.value === "string",
    ) &&
    typeof value.mark === "string" &&
    typeof value.icon === "string"
  );
}

export function isProductList(value: unknown): value is Product[] {
  return Array.isArray(value) && value.length > 0 && value.every(isProduct);
}

function isPayAccount(value: unknown): boolean {
  if (!isRecord(value)) return false;
  return (
    isLocalized(value.title) &&
    isLocalized(value.detail) &&
    typeof value.accountName === "string" &&
    typeof value.accountPhone === "string" &&
    isLocalized(value.steps)
  );
}

export function isShopSettings(value: unknown): value is ShopSettings {
  if (!isRecord(value) || !isRecord(value.payments)) return false;
  const cod = value.payments.cod;
  return (
    isLocalized(value.name) &&
    isLocalized(value.tagline) &&
    isLocalized(value.about) &&
    typeof value.phone === "string" &&
    typeof value.phoneTel === "string" &&
    isLocalized(value.address) &&
    isLocalized(value.hours) &&
    isLocalized(value.cityNote) &&
    typeof value.deliveryFee === "number" &&
    typeof value.freeDeliveryOver === "number" &&
    typeof value.adminPasscode === "string" &&
    value.adminPasscode.trim().length >= 4 &&
    isRecord(cod) &&
    isLocalized(cod.title) &&
    isLocalized(cod.detail) &&
    isPayAccount(value.payments.kbzpay) &&
    isPayAccount(value.payments.wavepay)
  );
}

export function saveProblems(
  products: Product[],
  categoryIds: string[],
  fitmentIds: string[],
): string[] {
  const problems: string[] = [];
  const ids = new Set<string>();
  const slugs = new Set<string>();
  const categories = new Set(categoryIds);
  const fitment = new Set(fitmentIds);
  for (const product of products) {
    if (ids.has(product.id)) problems.push(`duplicate id ${product.id}`);
    ids.add(product.id);
    if (slugs.has(product.slug)) problems.push(`duplicate slug ${product.slug}`);
    slugs.add(product.slug);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(product.slug)) {
      problems.push(`${product.id} has a bad slug`);
    }
    if (!categories.has(product.category)) {
      problems.push(`${product.id} has unknown category ${product.category}`);
    }
    if (!Number.isFinite(product.price) || product.price < 0) {
      problems.push(`${product.id} has a bad price`);
    }
    if (!Number.isInteger(product.stock) || product.stock < 0) {
      problems.push(`${product.id} has a bad stock count`);
    }
    if (!product.name.my.trim() || !product.name.en.trim()) {
      problems.push(`${product.id} is missing a name`);
    }
    for (const id of product.fitment) {
      if (!fitment.has(id)) problems.push(`${product.id} has unknown fitment ${id}`);
    }
  }
  return problems;
}

export function catalogProblems(
  products: Product[],
  categoryIds: string[],
  fitmentIds: string[],
): string[] {
  const problems = saveProblems(products, categoryIds, fitmentIds);
  if (products.length < 40) {
    problems.push(`expected at least 40 products, found ${products.length}`);
  }
  for (const product of products) {
    if (product.id !== product.slug) problems.push(`${product.id} id and slug differ`);
    if (!product.description.my.trim() || !product.description.en.trim()) {
      problems.push(`${product.id} is missing a description`);
    }
    if (product.fitment.length === 0) problems.push(`${product.id} has no fitment`);
  }
  for (const category of categoryIds) {
    const count = products.filter((product) => product.category === category).length;
    if (count < 5) problems.push(`category ${category} has only ${count} products`);
  }
  return problems;
}
