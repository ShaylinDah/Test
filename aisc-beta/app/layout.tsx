import type { Metadata } from "next";
import { Inter, Archivo } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { CrmProvider } from "@/lib/crm/store";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const archivo = Archivo({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--font-archivo" });

export const metadata: Metadata = {
  title: { default: "AISC | Auckland Indian Sports Club", template: "%s | AISC" },
  description: "Auckland Indian Sports Club: hockey, cricket and netball in Auckland since 1936. Beta preview.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NZ" className={`${inter.variable} ${archivo.variable}`}>
      <body className="min-h-screen font-sans antialiased [font-family:var(--font-inter),ui-sans-serif,system-ui]">
        <div className="bg-club-950 text-white/70 text-center text-xs font-medium px-4 py-1.5">
          Preview for the AISC committee. Fixtures and fees are sample data.
        </div>
        <CrmProvider>
          <Header />
          <main>{children}</main>
          <Footer />
        </CrmProvider>
      </body>
    </html>
  );
}
