// Copyright 2026 S Deepak Achary
// Licensed under the Apache License, Version 2.0

import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import Link from "next/link";
import { Header } from "@/components/Header";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { CookieBanner } from "@/components/CookieBanner";
import "./globals.css";

const inter = Inter({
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
  title: "Sadhan | Modern Career Platform",
  description: "Accelerate your career with AI-powered job search and application tracking.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#fcf8ff",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrains.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <AuthProvider>
          <Header />
          <main className="flex-1 relative z-0">{children}</main>
          <CookieBanner />
        </AuthProvider>
        
        <footer className="border-t border-border mt-20 py-12 bg-muted/50">
          <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center text-white font-bold shadow-sm">
                U
              </div>
              <span className="text-sm font-semibold tracking-tight text-foreground">
                Sadhan Platform
              </span>
            </div>
            
            <div className="flex items-center gap-8 text-xs font-medium text-muted-foreground">
              <span className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500" />
                Service Online
              </span>
              <span>© 2026 Sadhan Career Accelerator</span>
            </div>

            <nav className="flex items-center gap-6 text-xs font-medium text-muted-foreground">
              <Link href="/terms" prefetch={false} className="hover:text-foreground transition-colors">Terms</Link>
              <Link href="/privacy" prefetch={false} className="hover:text-foreground transition-colors">Privacy</Link>
              <Link href="/guide" prefetch={false} className="hover:text-foreground transition-colors">Guide</Link>
              <Link href="/security" prefetch={false} className="hover:text-foreground transition-colors">Security</Link>
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}