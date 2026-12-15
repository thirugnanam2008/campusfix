import type { Metadata, Viewport } from "next";
import { Toaster } from "sonner";
import "@/styles/globals.css";
import { SceneLoader } from "@/components/three/SceneLoader";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { CustomCursor } from "@/components/layout/CustomCursor";
import { PageTransition } from "@/components/layout/PageTransition";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: { default: "CampusFix - Report. Upvote. Fixed.", template: "%s | CampusFix" },
  description: "Report campus issues and lost items, upvote what matters, and track status from Open to Fixed.",
};
export const viewport: Viewport = { themeColor: "#07080c" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;700&display=swap" rel="stylesheet" />
      </head>
      <body>
        <SceneLoader />
        <SmoothScroll />
        <CustomCursor />
        <PageTransition />
        <Navbar />
        <main className="relative z-10 min-h-screen">{children}</main>
        <Footer />
        <Toaster theme="dark" position="top-center" richColors />
      </body>
    </html>
  );
}
