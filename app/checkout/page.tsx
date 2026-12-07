import type { Metadata } from "next";
import { CheckoutView } from "@/components/views/checkout-view";

export const metadata: Metadata = { title: "မှာယူမည်" };

export default function Page() {
  return <CheckoutView />;
}
