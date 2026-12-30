import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { Cormorant_Garamond, DM_Sans, Noto_Naskh_Arabic, Tajawal } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PublicOnly } from "@/components/PublicOnly";
import { GoogleAnalytics } from "@next/third-parties/google";
import { Analytics } from "@vercel/analytics/next";
import { getContent } from "@/lib/store";

const cormorant = Cormorant_Garamond({ variable: "--font-cormorant", subsets: ["latin"], weight: ["500", "600", "700"] });
const dmSans = DM_Sans({ variable: "--font-dm-sans", subsets: ["latin"], weight: ["400", "500", "600"] });
const naskh = Noto_Naskh_Arabic({ variable: "--font-naskh", subsets: ["arabic"], weight: ["500", "600", "700"] });
const tajawal = Tajawal({ variable: "--font-tajawal", subsets: ["arabic"], weight: ["400", "500", "700"] });

export async function generateMetadata(): Promise<Metadata> {
  const { site } = await getContent();
  return {
    title: { default: site.siteName, template: `%s · ${site.siteName}` },
    description: "Handmade candles and perfumes. Browse the full collection and prices.",
    ...(site.siteUrl ? { metadataBase: new URL(site.siteUrl) } : {}),
    // Proves to Google Search Console that this site is ours (code set in the site settings).
    ...(site.googleVerification?.trim() ? { verification: { google: site.googleVerification.trim() } } : {}),
  };
}

// Applies the saved theme/language before first paint to avoid a flash.
const initScript = `try{var d=document.documentElement;if(localStorage.getItem('moly-theme')==='dark')d.dataset.theme='dark';if(localStorage.getItem('moly-lang')==='ar'){d.lang='ar';d.dir='rtl'}}catch(e){}`;

// Cached so the year can be part of the prerendered HTML; it refreshes when the cache revalidates.
async function getCurrentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const year = await getCurrentYear();
  const { site } = await getContent();
  const gaId = site.googleAnalyticsId?.trim() ?? "";
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${cormorant.variable} ${dmSans.variable} ${naskh.variable} ${tajawal.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: initScript }} />
      </head>
      <body className="m-0 flex min-h-screen flex-col bg-bg font-sans text-ink">
        <Providers>
          <PublicOnly>
            <Header siteName={site.siteName} logo={site.logo} />
          </PublicOnly>
          <div className="flex-1">{children}</div>
          <PublicOnly>
            <Footer year={year} />
            {/* Visitors and page views in Vercel (project → Analytics). */}
            <Analytics />
          </PublicOnly>
        </Providers>
      </body>
      {/* Visits, page views and product clicks, only when a Measurement ID is set in the site settings. */}
      {gaId && (
        <PublicOnly>
          <GoogleAnalytics gaId={gaId} />
        </PublicOnly>
      )}
    </html>
  );
}
