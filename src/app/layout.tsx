import type { Metadata } from "next";
import { Google_Sans } from "next/font/google";
import { Toaster } from "sonner";
import { SiteNavbar } from "@/components/navbar";
import "./globals.css";

const googleSans = Google_Sans({
  variable: "--font-google-sans",
  subsets: ["latin", "bengali"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Greenloop — Thoughtful collection, better cycles",
  description:
    "Book reliable local waste collection and help useful materials find a second life with Greenloop.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${googleSans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <a className="skip-link" href="#home">Skip to content</a>
        <SiteNavbar />
        {children}
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
