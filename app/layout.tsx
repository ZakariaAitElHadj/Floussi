import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Zakaria Expenses Tracker",
  description: "A personal expense tracker with Google sign-in and cloud sync.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
