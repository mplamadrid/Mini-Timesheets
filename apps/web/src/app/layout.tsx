import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Mini Timesheets",
  description: "Timesheet tracking app",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-gray-50 text-gray-900">
        <nav className="bg-white border-b px-6 py-3 flex items-center gap-6">
          <Link href="/employees" className="text-sm font-medium text-blue-600 hover:text-blue-800">
            Employees
          </Link>
          <Link href="/time-entries" className="text-sm font-medium text-blue-600 hover:text-blue-800">
            Time entries
          </Link>
          <Link href="/weekly-summary" className="text-sm font-medium text-blue-600 hover:text-blue-800">
            Weekly summary
          </Link>
        </nav>
        <main className="flex-1">
          <Providers>{children}</Providers>
        </main>
      </body>
    </html>
  );
}

