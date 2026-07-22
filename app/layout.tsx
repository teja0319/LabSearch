import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MediReach Network — Home Blood Collection Partner Network",
  description: "PAN-India network of partner diagnostic laboratories and verified phlebotomists for home blood sample collection, corporate health camps and laboratory pickup.",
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
