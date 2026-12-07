import type { Metadata } from "next";
import { OrdersView } from "@/components/views/order-view";

export const metadata: Metadata = { title: "အော်ဒါများ" };

export default function Page() {
  return <OrdersView />;
}
