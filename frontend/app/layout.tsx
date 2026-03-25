import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tech Stock Sentiment",
  description: "Real-time tech stock sentiment tracking via AI.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
