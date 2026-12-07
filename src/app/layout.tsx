import type { Metadata } from "next";
import { Cormorant_Garamond, Heebo } from "next/font/google";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { WhatsAppSticky } from "@/components/layout/WhatsAppSticky";
import { site } from "@/data/site";
import "./globals.css";

const heebo = Heebo({
  variable: "--font-heebo",
  subsets: ["hebrew", "latin"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: `${site.brandFull} · ${site.tagline}`,
    template: `%s · ${site.brandFull}`,
  },
  description:
    "OVAL MOTORS באשדוד — יבוא ושיווק רכבי יוקרה, ליווי אישי ומכירת רכב בשקיפות מלאה.",
  openGraph: {
    title: `${site.brandFull} · ${site.tagline}`,
    description: `${site.tagline} · אשדוד`,
    locale: "he_IL",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="he"
      dir="rtl"
      className={`${heebo.variable} ${cormorant.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <WhatsAppSticky />
      </body>
    </html>
  );
}
