import type { Metadata } from "next";
import Footer from "@/components/Footer";
import InteractiveBackground from "@/components/InteractiveBackground";
import { MotionProvider } from "@/components/MotionPrimitives";
import Navbar from "@/components/Navbar";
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
      images: [
        {
          url: config.heroImageUrl || "/images/hero-architecture.jpg",
          width: 1200,
          height: 675,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: config.seoTitle,
      description: config.seoDescription,
      images: [config.heroImageUrl || "/images/hero-architecture.jpg"],
    },
  };
}

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('rampal-theme');if(t==='light'||t==='dark'){document.documentElement.setAttribute('data-theme',t);}else{document.documentElement.setAttribute('data-theme','dark');}}catch(e){document.documentElement.setAttribute('data-theme','dark');}})();`;

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { config } = await getSiteBundle();

  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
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
        <InteractiveBackground />
        <div className="app-foreground">
          <MotionProvider>
            <Navbar companyName={config.companyName} />
            <main>{children}</main>
            <Footer config={config} />
          </MotionProvider>
        </div>
      </body>
    </html>
  );
}
