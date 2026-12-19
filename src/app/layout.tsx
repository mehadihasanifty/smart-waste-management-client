import type { Metadata } from "next";
import { Google_Sans } from "next/font/google";
import { Toaster } from "sonner";
import { SiteNavbar } from "@/components/navbar";
import { ConfirmActionProvider } from "@/components/confirm-action";
import "./globals.css";
import "./additional.css";

const googleSans = Google_Sans({
  variable: "--font-google-sans",
  subsets: ["latin", "bengali"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Wastoria — Join Us in Creating a Cleaner, Greener Future.",
  description:
    "Book reliable waste collection, promote responsible recycling, and turn everyday waste into a cleaner, greener future with Wastoria.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${googleSans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <a className="skip-link" href="#home">Skip to content</a>
        <ConfirmActionProvider>
          <SiteNavbar />
          {children}
        </ConfirmActionProvider>
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
