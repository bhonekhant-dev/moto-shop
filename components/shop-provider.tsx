"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react";
import { createBrowserStore, useClientReady } from "@/lib/browser-store";
import { baseProducts, baseShop } from "@/lib/catalog";
import { t as translate, type CopyKey } from "@/lib/copy";
import { isProduct, isShopSettings } from "@/lib/store";
import type { BrowserDraft, CartLine, Lang, Order, Product, ShopSettings } from "@/lib/types";

const emptyCart: CartLine[] = [];
const emptyOrders: Order[] = [];
const emptyRecent: string[] = [];
const noDraft: BrowserDraft = { shop: null, products: null };

export const ORDERS_KEY = "moto-shop-orders";

const langStore = createBrowserStore<Lang>("moto-shop-lang", "my", (raw) => {
  const value = JSON.parse(raw) as unknown;
  return value === "en" ? "en" : "my";
});

const cartStore = createBrowserStore<CartLine[]>("moto-shop-cart", emptyCart, (raw) => {
  const value = JSON.parse(raw) as unknown;
  if (!Array.isArray(value)) return emptyCart;
  return value.filter(
    (line): line is CartLine =>
      !!line &&
      typeof line === "object" &&
      typeof (line as CartLine).id === "string" &&
      typeof (line as CartLine).qty === "number",
  );
});

const ordersStore = createBrowserStore<Order[]>(ORDERS_KEY, emptyOrders, (raw) => {
  const value = JSON.parse(raw) as unknown;
  return Array.isArray(value) ? (value as Order[]) : emptyOrders;
});

const draftStore = createBrowserStore<BrowserDraft>("moto-shop-draft", noDraft, (raw) => {
  const value = JSON.parse(raw) as BrowserDraft;
  if (!value || typeof value !== "object") return noDraft;
  const products = Array.isArray(value.products) && value.products.every(isProduct) ? value.products : null;
  const shop = value.shop && isShopSettings(value.shop) ? value.shop : null;
  return { shop, products };
});

const recentStore = createBrowserStore<string[]>("moto-shop-recent", emptyRecent, (raw) => {
  const value = JSON.parse(raw) as unknown;
  return Array.isArray(value) ? value.filter((item) => typeof item === "string").slice(0, 6) : emptyRecent;
});

function useStore<T>(store: ReturnType<typeof createBrowserStore<T>>): T {
  return useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
}

type ShopContextValue = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: CopyKey) => string;
  shop: ShopSettings;
  products: Product[];
  ready: boolean;
  draftActive: boolean;
  cart: CartLine[];
  addToCart: (id: string, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  clearCart: () => void;
  qtyInCart: (id: string) => number;
  orders: Order[];
  placeOrder: (order: Order) => void;
  saveDraft: (next: BrowserDraft) => void;
  clearDraft: () => void;
  recent: string[];
  rememberSearch: (query: string) => void;
  clearRecent: () => void;
};

const ShopContext = createContext<ShopContextValue | null>(null);

function liveProducts(): Product[] {
  return draftStore.getSnapshot().products ?? baseProducts;
}

export function ShopProvider({ children }: { children: React.ReactNode }) {
  const lang = useStore(langStore);
  const cart = useStore(cartStore);
  const orders = useStore(ordersStore);
  const draft = useStore(draftStore);
  const recent = useStore(recentStore);
  const ready = useClientReady();

  const shop = draft.shop ?? baseShop;
  const products = draft.products ?? baseProducts;

  const addToCart = useCallback((id: string, qty = 1) => {
    const product = liveProducts().find((item) => item.id === id);
    if (!product || product.stock <= 0 || qty <= 0) return;
    const current = cartStore.getSnapshot();
    const existing = current.find((line) => line.id === id);
    const nextQty = Math.min(product.stock, (existing?.qty ?? 0) + qty);
    const next = existing
      ? current.map((line) => (line.id === id ? { ...line, qty: nextQty } : line))
      : [...current, { id, qty: nextQty }];
    cartStore.set(next);
  }, []);

  const setQty = useCallback((id: string, qty: number) => {
    const product = liveProducts().find((item) => item.id === id);
    const current = cartStore.getSnapshot();
    if (!product || qty <= 0) {
      cartStore.set(current.filter((line) => line.id !== id));
      return;
    }
    const nextQty = Math.min(product.stock, Math.floor(qty));
    if (nextQty <= 0) {
      cartStore.set(current.filter((line) => line.id !== id));
      return;
    }
    const next = current.some((line) => line.id === id)
      ? current.map((line) => (line.id === id ? { ...line, qty: nextQty } : line))
      : [...current, { id, qty: nextQty }];
    cartStore.set(next);
  }, []);

  const clearCart = useCallback(() => cartStore.set([]), []);

  const qtyInCart = useCallback(
    (id: string) => cart.find((line) => line.id === id)?.qty ?? 0,
    [cart],
  );

  const placeOrder = useCallback((order: Order) => {
    ordersStore.set([order, ...ordersStore.getSnapshot()]);
    cartStore.set([]);
  }, []);

  const saveDraft = useCallback((next: BrowserDraft) => {
    draftStore.set({ shop: next.shop, products: next.products });
  }, []);

  const clearDraft = useCallback(() => draftStore.set(noDraft), []);

  const rememberSearch = useCallback((query: string) => {
    const trimmed = query.trim();
    if (trimmed.length < 2) return;
    const current = recentStore.getSnapshot();
    recentStore.set(
      [trimmed, ...current.filter((item) => item.toLowerCase() !== trimmed.toLowerCase())].slice(0, 6),
    );
  }, []);

  const clearRecent = useCallback(() => recentStore.set([]), []);

  const value = useMemo<ShopContextValue>(
    () => ({
      lang,
      setLang: (next) => langStore.set(next),
      t: (key) => translate(key, lang),
      shop,
      products,
      ready,
      draftActive: draft.shop !== null || draft.products !== null,
      cart,
      addToCart,
      setQty,
      clearCart,
      qtyInCart,
      orders,
      placeOrder,
      saveDraft,
      clearDraft,
      recent,
      rememberSearch,
      clearRecent,
    }),
    [
      lang,
      shop,
      products,
      ready,
      draft,
      cart,
      addToCart,
      setQty,
      clearCart,
      qtyInCart,
      orders,
      placeOrder,
      saveDraft,
      clearDraft,
      recent,
      rememberSearch,
      clearRecent,
    ],
  );

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
  const value = useContext(ShopContext);
  if (!value) throw new Error("useShop must be used within ShopProvider");
  return value;
}
