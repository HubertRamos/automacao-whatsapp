import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "WhatsApp AI", description: "Atendimento inteligente para conversas do WhatsApp." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}
