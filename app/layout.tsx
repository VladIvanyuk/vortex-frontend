import type { Metadata } from "next";
import { Exo_2 } from "next/font/google";
import { Providers } from "./providers";
import "./globals.css";

const exo = Exo_2({
  subsets: ["cyrillic", "latin"],
  variable: "--font-exo",
  display: "swap",
});

export const metadata: Metadata = {
  title: "VORTEX",
  description: "Платформа для проведения любительских лиг по CS2.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru" className={`dark ${exo.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
