import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Toaster } from "sonner";
import "./globals.css";

const anek = localFont({
  src: "./fonts/anek-latin.woff2",
  weight: "100 800",
  variable: "--font-anek",
  display: "swap",
});

// Only the taka sign and Bangla digits
const taka = localFont({
  src: "./fonts/anek-taka.woff2",
  weight: "100 800",
  variable: "--font-taka",
  display: "swap",
  preload: true,
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: "Pet Bazaar", template: "%s | Pet Bazaar" },
  description:
    "Buy or adopt a pet from approved sellers in Bangladesh, bid in live auctions, shop for food and accessories, and book a vet.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0a2463",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${anek.variable} ${taka.variable}`}>
      <body>
        {children}
        <Toaster
          position="bottom-center"
          toastOptions={{
            classNames: {
              toast: "!rounded-[10px] !border-line !text-[15px] !font-sans !text-ink !shadow-lg",
              description: "!text-body",
              actionButton: "!bg-navy !text-white !font-semibold !h-8 !px-3",
            },
          }}
        />
      </body>
    </html>
  );
}
