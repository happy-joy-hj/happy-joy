import type { Metadata } from "next";
import { Baloo_2, Nunito, Geist_Mono } from "next/font/google";
import "@/styles/globals.css";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
  display: "swap",
});

const baloo2 = Baloo_2({
  variable: "--font-baloo-2",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const description = "Quick cozy games to help you relax and smile.";

export const metadata: Metadata = {
  metadataBase: new URL("https://happy-joy.vercel.app"),
  title: {
    default: "Happy Joy",
    template: "%s | Happy Joy",
  },
  description,
  openGraph: {
    title: "Happy Joy",
    description,
    url: "/",
    siteName: "Happy Joy",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Happy Joy",
    description,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/7.0.1/css/all.min.css"
          referrerPolicy="no-referrer"
        />
      </head>
      <body
        className={`${nunito.variable} ${baloo2.variable} ${geistMono.variable} flex min-h-screen flex-col font-sans antialiased`}
      >
        <Navbar />
        <main className="container flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
