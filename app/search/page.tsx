import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchView } from "@/components/views/search-view";

export const metadata: Metadata = { title: "ရှာရန်" };

export default function Page() {
  return (
    <Suspense fallback={<p className="text-muted">ဖွင့်နေသည်</p>}>
      <SearchView />
    </Suspense>
  );
}
