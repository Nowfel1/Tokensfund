import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import SiteAnalytics from "@/components/SiteAnalytics";
import Footer from "@/components/Footer";
import "./globals.css";

// The homepage's text in Google and on shared links. Other pages set their own.
// No route names here, so it doesn't need an edit when a route changes.
const TITLE = "Crypto Swap Without an Account, No KYC | TokensFund";
const DESC =
  "Compare live quotes for Bitcoin, Ethereum, Monero, Zcash and more. Coins go straight to your own wallet. No account, no KYC for standard swaps.";

// Inter, the site's font, served from our own domain: no request goes to
// Google. Browsers that block fonts (Tor on Safest) use their system font.
const inter = localFont({
  src: "./fonts/inter.woff2",
  weight: "100 900",
  variable: "--font-inter",
  display: "swap",
  adjustFontFallback: false,
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://tokensfund.xyz"),
  title: {
    default: TITLE,
    template: "%s | TokensFund",
  },
  description: DESC,
  keywords: [
    "crypto swap",
    "cross-chain swap",
    "bitcoin swap",
    "monero swap",
    "XMR BTC swap",
    "best crypto exchange rates",
    "non-custodial exchange",
    "no KYC crypto swap",
    "decentralized exchange",
    "tokensfund",
  ],
  authors: [{ name: "TokensFund", url: "https://tokensfund.xyz" }],
  creator: "TokensFund",
  publisher: "TokensFund",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://tokensfund.xyz",
    siteName: "TokensFund",
    title: TITLE,
    description: DESC,
    images: [
      {
        url: "/og-image-v3.png",
        width: 1200,
        height: 630,
        alt: "TokensFund",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@Tokensfund",
    creator: "@Tokensfund",
    title: TITLE,
    description: DESC,
    images: ["/og-image-v3.png"],
  },
  verification: {
    google: "dkCQwdhLf8UawPA0TTEZgCZ3ia8BxBitcvXoTD5cVXo",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        {children}
        <Footer />
        <SiteAnalytics />
      </body>
    </html>
  );
}
