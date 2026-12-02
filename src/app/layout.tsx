import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Workspace | Real Estate",
  description: "Private real estate administration and agent workspace.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#f7f7f3] text-[#303831] antialiased">
        {children}
      </body>
    </html>
  );
}
