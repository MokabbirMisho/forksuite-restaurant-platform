import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ForkSuite — Restaurant commerce, made yours",
  description:
    "A reusable digital storefront, ordering experience, and management platform for independent restaurants.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
