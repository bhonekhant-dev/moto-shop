import type { Metadata } from "next";
import { CartView } from "@/components/views/cart-view";

export const metadata: Metadata = { title: "ခြင်း" };

export default function Page() {
  return <CartView />;
}
