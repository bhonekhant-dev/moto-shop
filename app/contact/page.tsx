import type { Metadata } from "next";
import { ContactView } from "@/components/views/info-views";

export const metadata: Metadata = { title: "ဆက်သွယ်ရန်" };

export default function Page() {
  return <ContactView />;
}
