import type { Metadata } from "next";
import "./globals.css";
import { DataProvider } from "@/contexts/DataContext";

export const metadata: Metadata = {
  title: "DataSync | Portal Assíncrono — TPRM",
  description: "Portal de Gestão de Risco de Terceiros (TPRM) para cadeias de suprimentos B2B. Homologação de fornecedores com análise de conformidade LGPD assistida por IA.",
  keywords: "TPRM, LGPD, gestão de risco, terceiros, fornecedores, compliance, DataSync",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body>
        <DataProvider>
          {children}
        </DataProvider>
      </body>
    </html>
  );
}
