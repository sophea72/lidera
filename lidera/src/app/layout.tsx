import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LIDERA",
  description: "Rede de líderes e coordenadores",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
