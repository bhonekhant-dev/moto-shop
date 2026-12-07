import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { categories, fitments } from "./categories";
import {
  amountUntilFree,
  cartTotals,
  catalogProblems,
  filterProducts,
  formatPhone,
  formatPrice,
  isMyanmarMobile,
  isShopSettings,
  normalizePhone,
  searchProducts,
  slugify,
  uniqueOrderId,
  validateCheckout,
} from "./store";
import type { Product, ShopSettings } from "./types";

const products = JSON.parse(
  readFileSync(new URL("../data/products.json", import.meta.url), "utf8"),
) as Product[];
const shop = JSON.parse(
  readFileSync(new URL("../data/shop.json", import.meta.url), "utf8"),
) as ShopSettings;

const delivery = { deliveryFee: 3000, freeDeliveryOver: 150000 };

test("sample catalog is complete and consistent", () => {
  assert.equal(isShopSettings(shop), true);
  const problems = catalogProblems(
    products,
    categories.map((category) => category.id),
    fitments.map((fitment) => fitment.id),
  );
  assert.deepEqual(problems, []);
  assert.ok(products.length >= 48);
});

test("formats MMK for both languages", () => {
  assert.equal(formatPrice(15500, "my"), "15,500 ကျပ်");
  assert.equal(formatPrice(15500, "en"), "MMK 15,500");
});

test("accepts Myanmar mobile numbers", () => {
  assert.equal(normalizePhone("09 421 000 000"), "09421000000");
  assert.equal(normalizePhone("+959421000000"), "09421000000");
  assert.equal(isMyanmarMobile("09421000000"), true);
  assert.equal(isMyanmarMobile("12345"), false);
  assert.equal(formatPhone("09421000000"), "09 421 000 000");
});

test("guest checkout requires a name, phone, township, and address", () => {
  const errors = validateCheckout({
    name: "A",
    phone: "123",
    township: "",
    address: "ab",
    note: "",
    paymentMethod: "cod",
    acknowledged: false,
  });
  assert.equal(errors.name, "name");
  assert.equal(errors.phone, "phone");
  assert.equal(errors.township, "township");
  assert.equal(errors.address, "address");
  assert.equal(errors.ack, undefined);

  const placeholder = validateCheckout({
    name: "Ma Hla",
    phone: "09 421 000 000",
    township: "kamayut",
    address: "No. 12 street",
    note: "",
    paymentMethod: "kbzpay",
    acknowledged: false,
  });
  assert.deepEqual(placeholder, { ack: "ack" });

  const ok = validateCheckout({
    name: "Ma Hla",
    phone: "09 421 000 000",
    township: "kamayut",
    address: "No. 12 street",
    note: "",
    paymentMethod: "cod",
    acknowledged: false,
  });
  assert.deepEqual(ok, {});
});

test("cart totals clamp stock and waive delivery over the threshold", () => {
  const oil = products.find((product) => product.slug === "shell-ax7");
  const helmet = products.find((product) => product.slug === "avex-modular");
  assert.ok(oil && helmet);
  const small = cartTotals(
    [
      { id: oil.id, qty: 2 },
      { id: helmet.id, qty: 4 },
    ],
    products,
    delivery,
  );
  assert.equal(small.items.length, 1);
  assert.equal(small.items[0]?.qty, 2);
  assert.equal(small.deliveryFee, 3000);
  assert.equal(small.total, oil.price * 2 + 3000);

  const tire = products.find((product) => product.slug === "maxxis-120");
  assert.ok(tire);
  const free = cartTotals([{ id: tire.id, qty: 2 }], products, delivery);
  assert.equal(free.deliveryFee, 0);
  assert.equal(amountUntilFree(free.subtotal, delivery), 0);
  assert.equal(amountUntilFree(1000, delivery), 149000);
});

test("search matches Burmese, English, and brand", () => {
  const shell = searchProducts(products, "Shell");
  assert.ok(shell.some((product) => product.slug === "shell-ax7"));
  const helmet = searchProducts(products, "ဦးထုပ်");
  assert.ok(helmet.length >= 5);
  const wave = searchProducts(products, "wave", {
    fitment: (id) => (id === "wave" ? "Honda Wave" : id),
  });
  assert.ok(wave.some((product) => product.fitment.includes("wave")));
  assert.deepEqual(searchProducts(products, "   "), []);
});

test("filters by category, brand, stock, and price", () => {
  const oils = filterProducts(products, {
    category: "oil",
    brands: ["Shell"],
    inStock: true,
    sort: "price-asc",
  });
  assert.ok(oils.length >= 2);
  assert.ok(oils.every((product) => product.brand === "Shell" && product.stock > 0));
  assert.ok(oils[0]!.price <= oils[1]!.price);
});

test("builds short stable ids and slugs", () => {
  assert.match(uniqueOrderId([]), /^MS-[A-Z0-9]+$/);
  assert.equal(slugify("LED Headlamp H4"), "led-headlamp-h4");
  assert.notEqual(uniqueOrderId(["MS-AAAAAA"], 1), undefined);
});
