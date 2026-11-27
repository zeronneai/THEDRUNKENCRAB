import type { Metadata, Viewport } from "next";
import { Alfa_Slab_One, Kalam, Outfit, Oswald } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SiteChrome from "@/components/SiteChrome";
import SWRegister from "@/components/SWRegister";
import { LangProvider } from "@/lib/lang";
import { MAIN, SITE } from "@/lib/site";

const display = Alfa_Slab_One({ subsets: ["latin"], weight: "400", variable: "--font-display" });
const hand = Kalam({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-hand" });
const body = Outfit({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-body" });
const cond = Oswald({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-cond" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "The Drunken Crab | Seafood by the Pound in North Hollywood and Santa Barbara", template: "%s | The Drunken Crab" },
  description: "Your favorite neighborhood crab shack. Shrimp, crawfish, crab and lobster by the pound in five sauces. Order online for pickup or delivery.",
  openGraph: { title: "The Drunken Crab", description: "Seafood by the pound, five sauces, four heats. Order online.", images: ["/photos/hero.webp"], type: "website" },
  icons: { icon: "/icon-192.png", apple: "/apple-touch-icon.png" },
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Drunken Crab", statusBarStyle: "black-translucent" },
};
export const viewport: Viewport = { themeColor: "#0E1F2B", viewportFit: "cover" };

const jsonLd = {
  "@context": "https://schema.org", "@type": "Restaurant", name: SITE.name, url: SITE.url, telephone: MAIN.tel, servesCuisine: ["Seafood", "Cajun"], image: `${SITE.url}/photos/hero.webp`,
  address: { "@type": "PostalAddress", streetAddress: MAIN.street, addressLocality: MAIN.city, addressRegion: MAIN.state, postalCode: MAIN.zip, addressCountry: "US" },
  potentialAction: { "@type": "OrderAction", target: `${SITE.url}/order` },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${hand.variable} ${body.variable} ${cond.variable}`}>
      <body className="min-h-screen">
        <script dangerouslySetInnerHTML={{ __html: "window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };" }} />
        <script defer src="/_vercel/insights/script.js" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <SWRegister />
        <LangProvider>
          <SiteChrome><Header /></SiteChrome>
          <main>{children}</main>
          <SiteChrome><Footer /></SiteChrome>
        </LangProvider>
      </body>
    </html>
  );
}
