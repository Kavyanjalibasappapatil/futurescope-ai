import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FutureScope AI — Neural Predictive Intelligence",
  description:
    "AI analyzes your daily habits — sleep, focus, movement, and spending — to forecast where they lead over the next 12 months.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
