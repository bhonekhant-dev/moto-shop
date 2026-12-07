import shopJson from "@/data/shop.json";
import productsJson from "@/data/products.json";
import type { Product, ShopSettings } from "./types";

export const baseShop = shopJson as ShopSettings;
export const baseProducts = productsJson as Product[];
