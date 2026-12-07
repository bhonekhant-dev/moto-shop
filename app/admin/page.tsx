import type { Metadata } from "next";
import { AdminView } from "@/components/views/admin-view";

export const metadata: Metadata = {
  title: "ပစ္စည်းစီမံရန်",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <AdminView />;
}
