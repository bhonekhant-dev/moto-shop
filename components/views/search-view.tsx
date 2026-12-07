"use client";

import { useEffect, useId, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { categories, fitments } from "@/lib/categories";
import { searchProducts } from "@/lib/store";
import { ProductGrid } from "../product-card";
import { useShop } from "../shop-provider";
import { EmptyState, PageTitle, SearchIcon } from "../ui";

export function SearchView() {
  const params = useSearchParams();
  const router = useRouter();
  const { products, t, recent, rememberSearch, clearRecent } = useShop();
  const urlQuery = params.get("q") ?? "";
  const [query, setQuery] = useState(urlQuery);
  const [seenQuery, setSeenQuery] = useState(urlQuery);
  const id = useId();
  if (seenQuery !== urlQuery) {
    setSeenQuery(urlQuery);
    setQuery(urlQuery);
  }

  useEffect(() => {
    document.title = query.trim() ? `${t("resultsFor")} ${query.trim()}` : t("search");
  }, [query, t]);

  useEffect(() => {
    const handle = window.setTimeout(() => {
      const trimmed = query.trim();
      const current = params.get("q") ?? "";
      if (trimmed === current) return;
      router.replace(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search", { scroll: false });
      if (trimmed.length >= 2) rememberSearch(trimmed);
    }, 250);
    return () => window.clearTimeout(handle);
  }, [query, params, router, rememberSearch]);

  const results = searchProducts(products, query, {
    category: (categoryId) => {
      const category = categories.find((item) => item.id === categoryId);
      return category ? `${category.name.my} ${category.name.en}` : categoryId;
    },
    fitment: (fitmentId) => {
      const fitment = fitments.find((item) => item.id === fitmentId);
      return fitment ? `${fitment.my} ${fitment.en}` : fitmentId;
    },
  });

  return (
    <div>
      <PageTitle title={t("search")} />
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          const trimmed = query.trim();
          if (trimmed) rememberSearch(trimmed);
          router.replace(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search");
        }}
      >
        <label className="sr-only" htmlFor={id}>
          {t("search")}
        </label>
        <div className="relative">
          <input
            id={id}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            type="search"
            enterKeyHint="search"
            autoFocus
            placeholder={t("searchPlaceholder")}
            className="field min-h-14 pr-14"
          />
          <button type="submit" className="absolute top-1.5 right-1.5 grid h-11 w-11 place-items-center" aria-label={t("search")}>
            <SearchIcon />
          </button>
        </div>
      </form>
      {query.trim().length === 0 ? (
        <div className="mt-6">
          <p className="text-sm text-muted">{t("searchPrompt")}</p>
          {recent.length > 0 ? (
            <div className="mt-4">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-sm font-semibold">{t("recent")}</h2>
                <button type="button" className="min-h-10 px-2 text-sm text-muted underline" onClick={clearRecent}>
                  {t("clearRecent")}
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {recent.map((item) => (
                  <button
                    key={item}
                    type="button"
                    className="inline-flex min-h-10 items-center rounded-full border border-line bg-surface px-3 text-sm"
                    onClick={() => setQuery(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : results.length === 0 ? (
        <div className="mt-6">
          <EmptyState title={t("searchEmpty")} body={t("searchEmptyBody")} />
        </div>
      ) : (
        <div className="mt-5">
          <p className="mb-3 text-sm text-muted">
            {results.length} {t("items")}
          </p>
          <ProductGrid products={results} />
        </div>
      )}
    </div>
  );
}
