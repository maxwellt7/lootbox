import type React from "react";
import type { Metadata } from "next";
import { Orbitron, Inter } from "next/font/google";
import { ApolloClientProvider } from "@/components/providers/apollo-provider";
import Navigation from "@/components/navigation";
import "./globals.css";

const orbitron = Orbitron({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-orbitron",
});

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "LOOTBOX - Dialed In Gaming Performance",
  description:
    "Crash-free energy, razor focus, and elite-level hydration engineered for gamers who grind.",
  generator: "v0.app",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${orbitron.variable} ${inter.variable} antialiased`}
    >
      <body>
        <ApolloClientProvider>
          <Navigation />
          {children}
        </ApolloClientProvider>
      </body>
    </html>
  );
}
