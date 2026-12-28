import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { SiteFooter } from '@/app/_components/SiteFooter';
import { SiteHeader } from '@/app/_components/SiteHeader';
import { siteUrl } from '@/shared/lib/site';
import './globals.css';

// Self-hosted: the build never calls Google Fonts, so it works in CI and
// behind a corporate proxy, and no visitor data goes to a third party.
const inter = localFont({
  src: './fonts/inter-latin-wght-normal.woff2',
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: 'My-Ekart – Shop electronics, home, fashion and more',
    template: '%s | My-Ekart',
  },
  description:
    'Shop electronics, home and kitchen, fashion, books, sports and beauty at My-Ekart. Free delivery on orders over ₹499.',
  applicationName: 'My-Ekart',
  openGraph: { type: 'website', siteName: 'My-Ekart', locale: 'en_IN' },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = {
  themeColor: '#c2410c',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en-IN" className={inter.variable}>
      <body className="flex min-h-dvh flex-col font-sans">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-control focus:bg-surface focus:px-4 focus:py-2"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main" className="container-page flex-1 py-6 md:py-8">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
