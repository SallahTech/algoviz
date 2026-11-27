import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toast";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { ErrorBoundary } from "@/components/ErrorBoundary";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "AlgoViz - Interactive Algorithm Visualizer",
    template: "%s | AlgoViz",
  },
  description: "Professional algorithm visualization web application. Visualize pathfinding algorithms like A*, Dijkstra's, BFS, and DFS with real-time animations and performance metrics.",
  keywords: [
    "algorithm visualization",
    "pathfinding",
    "A* algorithm",
    "Dijkstra",
    "BFS",
    "DFS",
    "graph algorithms",
    "algorithm learning",
    "computer science education",
  ],
  authors: [{ name: "AlgoViz Team" }],
  creator: "AlgoViz",
  publisher: "AlgoViz",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    title: "AlgoViz - Interactive Algorithm Visualizer",
    description: "Professional algorithm visualization web application. Visualize pathfinding algorithms with real-time animations.",
    siteName: "AlgoViz",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "AlgoViz Algorithm Visualizer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AlgoViz - Interactive Algorithm Visualizer",
    description: "Professional algorithm visualization web application.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: process.env.GOOGLE_VERIFICATION,
  },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/logo-icon.svg", sizes: "40x40", type: "image/svg+xml" },
    ],
    apple: [
      { url: "/logo-icon.svg", sizes: "180x180", type: "image/svg+xml" },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth" suppressHydrationWarning>
      <head>
        <link rel="manifest" href="/manifest.json" />
      </head>
      <body className={inter.className}>
        <ErrorBoundary>
          <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
            <a href="#main-content" className="skip-to-main">
              Skip to main content
            </a>
            {children}
            <Toaster />
          </ThemeProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}

