
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MindCast AI | Learn Smarter",
  description:
    "Transform videos, documents and notes into knowledge with MindCast AI.",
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
