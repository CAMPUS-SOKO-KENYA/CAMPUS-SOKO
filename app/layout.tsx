import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Campus Soko | Kenya's Student Marketplace",
  description: "Buy, sell and discover student essentials across universities and colleges in Kenya."
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}