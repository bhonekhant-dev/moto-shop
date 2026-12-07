"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { useShop } from "./shop-provider";
import { SearchForm, SearchIcon } from "./ui";

function Mark() {
  return (
    <svg viewBox="0 0 32 32" className="h-8 w-8 shrink-0" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#9f2d1f" />
      <circle cx="16" cy="16" r="7" fill="none" stroke="#fffdf8" strokeWidth="2" />
      <circle cx="16" cy="16" r="2" fill="#fffdf8" />
      <path d="M16 6v3M16 23v3M6 16h3M23 16h3" stroke="#fffdf8" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function LangToggle() {
  const { lang, setLang, t } = useShop();
  return (
    <div className="flex shrink-0 rounded-full bg-chip p-1" role="group" aria-label={t("language")}>
      {(["my", "en"] as const).map((code) => (
        <button
          key={code}
          type="button"
          aria-pressed={lang === code}
          onClick={() => setLang(code)}
          className={`min-h-10 min-w-11 rounded-full px-3 text-sm font-semibold ${
            lang === code ? "bg-surface text-ink shadow-sm" : "text-muted"
          }`}
        >
          {code === "my" ? "မြန်မာ" : "EN"}
        </button>
      ))}
    </div>
  );
}

function DesktopNav() {
  const pathname = usePathname();
  const { t } = useShop();
  const links = [
    { href: "/", label: t("home"), exact: true },
    { href: "/categories", label: t("categories"), exact: false },
    { href: "/about", label: t("about"), exact: true },
    { href: "/contact", label: t("contact"), exact: true },
  ];
  return (
    <nav className="mx-auto hidden max-w-5xl gap-1 px-4 pb-2 md:flex" aria-label={t("openMenu")}>
      {links.map((link) => {
        const active = link.exact
          ? pathname === link.href
          : pathname === link.href || pathname.startsWith("/c/");
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex min-h-10 items-center rounded-full px-3 text-sm font-medium ${
              active ? "bg-ink text-white" : "text-muted"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function Header() {
  const { shop, lang, t, cart, draftActive } = useShop();
  const count = cart.reduce((sum, line) => sum + line.qty, 0);
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface">
      <div className="h-1 bg-accent" />
      <div className="mx-auto flex max-w-5xl items-center gap-2 px-4 py-2.5">
        <Link href="/" className="flex min-w-0 flex-1 items-center gap-2">
          <Mark />
          <span className="text-[1.05rem] leading-tight font-semibold">{shop.name[lang]}</span>
        </Link>
        <div className="hidden w-72 md:block">
          <SearchForm />
        </div>
        <LangToggle />
        <Link
          href="/cart"
          className="relative hidden min-h-11 items-center rounded-full bg-ink px-4 text-sm font-semibold text-white md:inline-flex"
        >
          {t("cart")}
          {count > 0 ? (
            <span className="ml-2 inline-flex min-w-5 justify-center rounded-full bg-accent px-1 text-xs text-white">
              {count}
            </span>
          ) : null}
        </Link>
      </div>
      <Suspense fallback={null}>
        <DesktopNav />
      </Suspense>
      {draftActive ? (
        <Link href="/admin" className="block bg-warn-bg px-4 py-2 text-center text-sm text-warn">
          {t("draftBanner")}
        </Link>
      ) : null}
    </header>
  );
}

function NavIcon({ name }: { name: "home" | "grid" | "search" | "cart" }) {
  const common = {
    viewBox: "0 0 24 24",
    className: "h-6 w-6",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    "aria-hidden": true as const,
  };
  if (name === "home") {
    return (
      <svg {...common}>
        <path d="M4 11.5 12 5l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-8.5z" strokeLinejoin="round" />
      </svg>
    );
  }
  if (name === "grid") {
    return (
      <svg {...common}>
        <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
        <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
        <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
        <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />
      </svg>
    );
  }
  if (name === "search") return <SearchIcon />;
  return (
    <svg {...common}>
      <path d="M6 8h12l-1 11H7L6 8z" strokeLinejoin="round" />
      <path d="M9 8V7a3 3 0 0 1 6 0v1" strokeLinecap="round" />
    </svg>
  );
}

export function BottomNav() {
  const pathname = usePathname();
  const { t, cart } = useShop();
  const count = cart.reduce((sum, line) => sum + line.qty, 0);
  const items = [
    { href: "/", label: t("home"), icon: "home" as const, active: pathname === "/" },
    {
      href: "/categories",
      label: t("categories"),
      icon: "grid" as const,
      active: pathname === "/categories" || pathname.startsWith("/c/"),
    },
    { href: "/search", label: t("search"), icon: "search" as const, active: pathname === "/search" },
    { href: "/cart", label: t("cart"), icon: "cart" as const, active: pathname === "/cart" },
  ];
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      aria-label={t("openMenu")}
    >
      <ul className="grid h-[4.5rem] grid-cols-4">
        {items.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={item.active ? "page" : undefined}
              className={`flex h-full flex-col items-center justify-center gap-1 px-1 text-center text-[12px] leading-tight font-medium ${
                item.active ? "text-accent" : "text-muted"
              }`}
            >
              <span className="relative">
                <NavIcon name={item.icon} />
                {item.icon === "cart" && count > 0 ? (
                  <span className="absolute -top-1.5 -right-2 grid min-h-4 min-w-4 place-items-center rounded-full bg-accent px-1 text-[10px] font-semibold text-white">
                    {count}
                  </span>
                ) : null}
              </span>
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function Footer() {
  const { t, shop, lang } = useShop();
  const links = [
    { href: "/about", label: t("about") },
    { href: "/contact", label: t("contact") },
    { href: "/orders", label: t("yourOrders") },
    { href: "/admin", label: t("admin") },
  ];
  return (
    <footer className="mt-10 border-t border-line pt-5 pb-4">
      <p className="font-semibold">{shop.name[lang]}</p>
      <p className="mt-1 text-sm text-muted">{shop.address[lang]}</p>
      <p className="text-sm text-muted">{shop.hours[lang]}</p>
      <a href={`tel:${shop.phoneTel}`} className="mt-1 inline-flex min-h-11 items-center font-semibold">
        {shop.phone}
      </a>
      <nav className="mt-2 flex flex-wrap gap-x-4">
        {links.map((link) => (
          <Link key={link.href} href={link.href} className="inline-flex min-h-11 items-center text-sm underline decoration-line underline-offset-4">
            {link.label}
          </Link>
        ))}
      </nav>
      <p className="mt-3 max-w-prose text-sm leading-relaxed text-muted">{t("sampleFooter")}</p>
    </footer>
  );
}
