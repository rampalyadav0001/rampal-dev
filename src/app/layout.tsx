import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getSiteBundle } from "@/lib/content-service";
import "./globals.css";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { config } = await getSiteBundle();
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://rampal.dev";

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: config.seoTitle,
      template: `%s | ${config.companyName}`,
    },
    description: config.seoDescription,
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      siteName: config.companyName,
      title: config.seoTitle,
      description: config.seoDescription,
      url: baseUrl,
      images: [{ url: "/images/hero-architecture.jpg", width: 1200, height: 675 }],
    },
    twitter: {
      card: "summary_large_image",
      title: config.seoTitle,
      description: config.seoDescription,
      images: ["/images/hero-architecture.jpg"],
    },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { config } = await getSiteBundle();

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap"
        />
      </head>
      <body>
        <Navbar companyName={config.companyName} />
        <main>{children}</main>
        <Footer config={config} />
      </body>
    </html>
  );
}
