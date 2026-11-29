import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title:"EAN | Eramarindo Academic Network", description:"Academic identity, institutional verification, and knowledge network." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id"><body>{children}</body></html>;
}
