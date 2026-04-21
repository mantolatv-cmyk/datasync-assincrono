import type { Metadata, Viewport } from "next";
import "./globals.css";
import { NotificationProvider } from "@/contexts/NotificationContext";
import { DataProvider } from "@/contexts/DataContext";
import ToastContainer from "@/components/ToastContainer";
import ServiceWorkerRegistrar from "@/components/ServiceWorkerRegistrar";
import PWAInstallPrompt from "@/components/PWAInstallPrompt";

export const metadata: Metadata = {
  title: "DataSync | Portal Assíncrono — TPRM",
  description: "Portal de Gestão de Risco de Terceiros (TPRM) para cadeias de suprimentos B2B. Homologação de fornecedores com análise de conformidade LGPD assistida por IA.",
  keywords: "TPRM, LGPD, gestão de risco, terceiros, fornecedores, compliance, DataSync",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "DataSync TPRM",
  },
  formatDetection: {
    telephone: false,
  },
  other: {
    "mobile-web-app-capable": "yes",
    "msapplication-TileColor": "#000000",
    "msapplication-tap-highlight": "no",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192x192.svg", sizes: "192x192", type: "image/svg+xml" },
      { url: "/icons/icon-512x512.svg", sizes: "512x512", type: "image/svg+xml" },
    ],
    apple: [
      { url: "/icons/icon-152x152.svg", sizes: "152x152", type: "image/svg+xml" },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: "#00ff88",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body>
        <NotificationProvider>
          <DataProvider>
            <ServiceWorkerRegistrar />
            {children}
            <ToastContainer />
            <PWAInstallPrompt />
          </DataProvider>
        </NotificationProvider>
      </body>
    </html>
  );
}
