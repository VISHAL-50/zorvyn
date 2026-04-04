import { Sora, Space_Grotesk } from "next/font/google";
import "./globals.css";

const headingFont = Sora({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const bodyFont = Space_Grotesk({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata = {
  title: "MoneyFlow",
  description: "MoneyFlow role based finance dashboard",
};

export default function RootLayout({
  children,
}) {
  return (
    <html
      lang="en"
      className={`${headingFont.variable} ${bodyFont.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
