import { legacyArchiveOrigin } from "@/lib/legacy-evidence";
import { searchPolicy } from "@/lib/search-policy";
import { siteOrigin, socialCard } from "@/lib/seo";
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Barlow_Condensed, Anton, Space_Grotesk } from "next/font/google";
import "./globals.css";
import "@/styles/typography.css";
import "@/styles/editorial-tokens.css";
import { ThemeProvider } from "@/components/theme-provider";
import { AiwaRouteTransition } from "@/components/aiwa-route-transition";
import { AiwaGlobalEnding } from "@/components/aiwa-global-ending";
import { organizationSchema as aiwaOrganization } from "@/lib/organization-schema";


const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const aiwaText = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const aiwaDisplay = Barlow_Condensed({
  variable: "--font-aiwa-display",
  subsets: ["latin"],
  weight: ["700", "800", "900"],
  style: ["normal", "italic"],
  display: "swap",
});

const aiwaPoster = Anton({
  variable: "--font-aiwa-poster",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

// Fail closed on a production-origin build until evidence continuity is configured.
legacyArchiveOrigin();
export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin),
  applicationName: "Aiwa Media Group",
  verification: searchPolicy().enabled ? {
    ...(process.env.AIWA_GOOGLE_SITE_VERIFICATION ? { google: process.env.AIWA_GOOGLE_SITE_VERIFICATION } : {}),
    ...(process.env.AIWA_BING_SITE_VERIFICATION ? { other: { "msvalidate.01": process.env.AIWA_BING_SITE_VERIFICATION } } : {}),
  } : undefined,
  icons: {
    icon: [{ url: "/branding/aiwa-icon.png", sizes: "192x192", type: "image/png" }],
    shortcut: "/branding/aiwa-icon.png",
    apple: [{ url: "/branding/aiwa-icon.png", sizes: "192x192", type: "image/png" }],
  },
  manifest: "/site.webmanifest",
  title: "Aiwa Media Group | Creative, Digital & Technology Agency",
  description:
    "Aiwa Media Group is a Muscat-based creative, digital and technology agency. Branding, digital marketing, film production, events and software.",
  authors: [{ name: "Aiwa Media Group", url: siteOrigin }],
  creator: "Aiwa Media Group",
  publisher: "Aiwa Media Group",
  category: "Creative, digital and technology agency",
  formatDetection: { telephone: true, email: true, address: true },
  // Rich previews and snippet length are only widened on an approved indexable build.
  robots: searchPolicy().enabled ? {
    index: true, follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  } : undefined,
  // Regional hints for geographic search and local answer engines (Muscat Governorate, Oman).
  other: { "geo.region": "OM-MA", "geo.placename": "Muscat", "geo.country": "OM", "content-language": "en" },
  openGraph: {
    title: "Aiwa Media Group",
    description: "Ideas that move people. Creative, digital and technology, from Muscat to everywhere.",
    type: "website",
    siteName: "Aiwa Media Group",
    locale: "en_GB",
    images: [{ url: socialCard.path, width: socialCard.width, height: socialCard.height, alt: socialCard.alt }],
  },
  twitter: { card: "summary_large_image", site: "@aiwamediagroup", images: [socialCard.path] },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0f0f0f" },
    { media: "(prefers-color-scheme: light)", color: "#f5f5f3" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${aiwaText.variable} ${aiwaDisplay.variable} ${aiwaPoster.variable} h-full antialiased`}
      data-aiwa-roc={process.env.AIWA_ROC_GROTESK_WOFF2_BASE64 || process.env.AIWA_ROC_GROTESK_B64_01 ? "true" : undefined}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(aiwaOrganization).replace(/</g, "\\u003c"),
          }}
        />
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <AiwaGlobalEnding />
          <AiwaRouteTransition />
        </ThemeProvider>
      </body>
    </html>
  );
}
