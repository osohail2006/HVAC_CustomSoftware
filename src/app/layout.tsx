import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "Furnace & AC Experts", description: "Business manager" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
