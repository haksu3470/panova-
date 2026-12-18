import type { Metadata } from "next";
import { Geist, Geist_Mono, Noto_Sans_Arabic } from "next/font/google";
import RecoveryRedirect from "@/components/auth/RecoveryRedirect";
import { SITE_ORIGIN } from "@/lib/siteUrl";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin", "cyrillic"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const arabic = Noto_Sans_Arabic({
  variable: "--font-arabic",
  subsets: ["arabic"],
  display: "swap",
});

const title = "Panova Group — İnsan kaynakları, tarım, inşaat, ticaret ve sosyal projeler";
const description =
  "Panova Group; Bangladeş, Türkiye ve Kuzey Makedonya ofisleriyle insan kaynakları (yurt dışı istihdam), tarım ve hayvancılık, inşaat, ticaret (Trade) ve sosyal projeler alanlarında çalışır.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: {
    default: title,
    template: "%s | Panova Group",
  },
  description,
  openGraph: {
    title,
    description,
    siteName: "Panova Group",
    type: "website",
    url: SITE_ORIGIN,
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${arabic.variable} h-full antialiased`}
      style={{ colorScheme: "light" }}
    >
      <body className="min-h-full flex flex-col">
        <RecoveryRedirect />
        {children}
      </body>
    </html>
  );
}
