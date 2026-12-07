"use client";

import { useEffect } from "react";
import { useShop } from "@/components/shop-provider";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t } = useShop();
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div className="rounded-2xl border border-dashed border-line bg-surface px-5 py-10 text-center">
      <h1 className="text-lg font-semibold">{t("errorTitle")}</h1>
      <p className="mx-auto mt-2 max-w-sm text-sm text-muted">{t("errorBody")}</p>
      <button type="button" className="btn btn-primary mt-5" onClick={reset}>
        {t("retry")}
      </button>
    </div>
  );
}
