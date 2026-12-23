import { Suspense } from "react";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { TabBar } from "@/components/layout/tab-bar";
import { getCartCount } from "@/lib/session";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#main" className="sr-only z-50 rounded-control bg-navy px-4 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <Suspense>
        <Tabs />
      </Suspense>
    </>
  );
}

async function Tabs() {
  return <TabBar cartCount={await getCartCount()} />;
}
