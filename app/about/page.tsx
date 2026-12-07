import type { Metadata } from "next";
import { AboutView } from "@/components/views/info-views";

export const metadata: Metadata = { title: "ဆိုင်အကြောင်း" };

export default function Page() {
  return <AboutView />;
}
