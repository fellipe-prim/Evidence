import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Evidence",
  description: "Jogo de investigação Detetive para web.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
