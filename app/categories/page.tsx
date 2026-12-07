import type { Metadata } from "next";
import { CategoriesView } from "@/components/views/info-views";

export const metadata: Metadata = { title: "အမျိုးအစား" };

export default function Page() {
  return <CategoriesView />;
}
