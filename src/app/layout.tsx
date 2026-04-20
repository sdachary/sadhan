import type { Metadata } from "next";
import { Space_Grotesk, JetBrains_Mono } from "next/font/google";
import { Header } from "@/components/Header";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Unnati | Sovereign Career Platform",
  description: "High-performance job application tracking and automated career acceleration.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0a0a0a",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${jetbrains.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground texture-noise">
        <Header />
        <main className="flex-1 relative z-0">{children}</main>
        
        <footer className="border-t border-border mt-20 py-12 bg-muted/30">
          <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 border border-border flex items-center justify-center text-[10px] font-mono">
                UN
              </div>
              <span className="text-sm font-mono uppercase tracking-widest text-muted-foreground">
                Sovereign Career Instrument v0.1.0
              </span>
            </div>
            
            <div className="flex items-center gap-8 text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
              <span className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                System Nominal
              </span>
              <span>© 2026 Unnati Platform</span>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}