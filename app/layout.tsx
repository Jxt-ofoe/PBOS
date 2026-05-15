import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PBOS Auth",
  description: "Personal Brand OS authentication foundation"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen pbos-bg antialiased">{children}</body>
    </html>
  );
}
