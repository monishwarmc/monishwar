import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { MonishwarProvider } from "./components/contexts/MonishwarContext";
import { SessionProvider } from "./components/contexts/SessionContext";
import { PERSONAL_INFO, SUMMARY } from "./constants/portfolio.constants";

const geistSans = localFont({
  src: "../public/fonts/geist-latin.woff2",
  variable: "--font-geist-sans",
  weight: "100 900",
});

const geistMono = localFont({
  src: "../public/fonts/geist-mono-latin.woff2",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: `${PERSONAL_INFO.name} — ${PERSONAL_INFO.title}`,
  description: SUMMARY.slice(0, 160),
};

/**
 * The scene handles camera pinch-zoom itself. `viewportFit: cover` lets the
 * HUD reach under the notch, which its safe-area insets then respect.
 */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#05070a",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body>
        <SessionProvider>
          <MonishwarProvider>{children}</MonishwarProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
