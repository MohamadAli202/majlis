import type { Metadata } from "next";
import { ToastProvider } from "@/components/Toast";
import "./globals.css";

export const metadata: Metadata = {
  title: "Majlis Venues — Premium venue booking in Kuwait",
  description:
    "Majlis is Kuwait's all-in-one venue booking platform — wedding halls, conference centres, boardrooms, and training studios. Owned by Mohamad Ali.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-navy-300 font-sans text-ash-100 antialiased">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
