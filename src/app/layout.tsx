import type { Metadata } from "next";
import Image from "next/image";
import { Google_Sans } from "next/font/google";
import { Suspense } from "react";
import { Menu } from "lucide-react";
import { Toaster } from "sonner";
import { SiteNavbar } from "@/components/navbar";
import { ScrollResetAfterReload } from "@/components/scroll-reset";
import "./globals.css";
import "./additional.css";

const googleSans = Google_Sans({
  variable: "--font-google-sans",
  subsets: ["latin", "bengali"],
  weight: ["400", "500", "600", "700"],
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  title: "Wastoria — Join Us in Creating a Cleaner, Greener Future.",
  description:
    "Book reliable waste collection, promote responsible recycling, and turn everyday waste into a cleaner, greener future with Wastoria.",
};

function SiteNavbarFallback() {
  return (
    <header className="site-header" aria-hidden="true">
      <div className="announcement-bar">
        <div className="announcement-inner">
          <span className="announcement-dot" />
          <p>Good habits make a greener city.</p>
          <span className="announcement-link">Discover our collection service</span>
        </div>
      </div>
      <div className="navbar">
        <div className="navbar-inner">
          <span className="brand">
            <span className="brand-mark-wrap"><Image src="/image/brand_logo.jpeg" alt="" width={42} height={42} priority /></span>
            <span className="brand-copy"><span className="brand-name">Wastoria<span>.</span></span><span className="brand-tagline">Building a Cleaner Future Through Smarter Waste Management.</span></span>
          </span>
          <div className="desktop-nav-links"><span className="nav-link">Home</span><span className="nav-link">About us</span><span className="nav-link">Services</span><span className="nav-link">Categories</span></div>
          <button className="mobile-menu-button" type="button" tabIndex={-1}><Menu size={21} aria-hidden="true" /></button>
        </div>
      </div>
    </header>
  );
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${googleSans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <a className="skip-link" href="#home">Skip to content</a>
        <ScrollResetAfterReload />
        <Suspense fallback={<SiteNavbarFallback />}>
          <SiteNavbar />
        </Suspense>
        {children}
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
