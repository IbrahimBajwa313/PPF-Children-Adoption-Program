import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"
import { Toaster } from "@/components/ui/toaster"
import { Suspense } from "react"
import { AppHeader } from "@/components/app-header"

export const metadata: Metadata = {
  title: "PPF Children Adoption System | Secure & Compassionate Child Adoption",
  description:
    "PPF Children Adoption System is a trusted platform that simplifies the adoption process. Learn, connect, and start your journey towards building a family.",
  keywords: [
    "Children Adoption",
    "Adoption Platform",
    "PPF",
    "Family Adoption",
    "Child Care",
    "Secure Adoption System",
  ],
  authors: [{ name: "PPF Organization" }],
  openGraph: {
    title: "PPF Children Adoption System",
    description:
      "A secure and compassionate adoption system designed to connect families and children with care and transparency.",
    url: "https://yourdomain.com",
    siteName: "PPF Children Adoption System",
    images: [
      {
        url: "/logo.png",
        width: 800,
        height: 600,
        alt: "PPF Children Adoption System",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "PPF Children Adoption System",
    description:
      "Explore the PPF Children Adoption System, a safe and transparent platform for adoption.",
    images: ["/logo.png"],
  },
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body suppressHydrationWarning className={`font-sans ${GeistSans.variable} ${GeistMono.variable}`}>
        <AppHeader />
        <Suspense fallback={<div>Loading...</div>}>
          <main className="max-w-6xl mx-auto px-4 py-6">{children}</main>
        </Suspense>
        <Toaster />
        <Analytics />
      </body>
    </html>
  )
}
