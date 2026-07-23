import type { Metadata, Viewport } from "next";
import { Inter, Michroma } from "next/font/google";
import "./globals.css";

const michroma = Michroma({
  variable: "--font-michroma",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "MOLVRA — Made to fit your game",
  description:
    "MOLVRA is a performance soccer cleat with localized heat-moldable fit zones, a stable soleplate platform, and a personalized comfort system.",
  icons: {
    icon: "/brand/molvra-mark.svg",
  },
  openGraph: {
    title: "MOLVRA — Made to fit your game",
    description: "A performance cleat shaped around the athlete.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#050505",
  width: "device-width",
  initialScale: 1,
  // The 3D stage manages its own pinch gestures; page zoom stays enabled
  // for accessibility.
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${michroma.variable} ${inter.variable} bg-nearblack`}
    >
      <body className="antialiased">{children}</body>
    </html>
  );
}
