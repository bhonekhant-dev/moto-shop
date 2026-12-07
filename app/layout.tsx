import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro, Noto_Sans_Myanmar } from "next/font/google";
import { Suspense } from "react";
import { BottomNav, Footer, Header } from "@/components/chrome";
import { ShopProvider } from "@/components/shop-provider";
import { baseShop } from "@/lib/catalog";
import "./globals.css";

const latin = Be_Vietnam_Pro({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-latin",
  display: "swap",
});

const myanmar = Noto_Sans_Myanmar({
  subsets: ["myanmar", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-myanmar",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${baseShop.name.my} · ${baseShop.name.en}`,
    template: `%s · ${baseShop.name.my}`,
  },
  description: `${baseShop.tagline.my} ${baseShop.tagline.en}`,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f3efe6",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="my" className={`${myanmar.variable} ${latin.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <ShopProvider>
          <Header />
          <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 pt-4 pb-[calc(6rem+env(safe-area-inset-bottom))] md:pb-10">
            <div className="flex-1">{children}</div>
            <Footer />
          </div>
          <Suspense fallback={<div className="h-[4.5rem] md:hidden" />}>
            <BottomNav />
          </Suspense>
        </ShopProvider>
      </body>
    </html>
  );
}
