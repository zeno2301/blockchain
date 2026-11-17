import type { Metadata } from "next";
import { ReactNode } from "react";
import { Header } from "../components/Header";
import { Web3Provider } from "../services/web3/Web3Provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Прозрачное голосование — DApp",
  description: "DApp для голосования «За / Против» на Solidity + Next.js (Scaffold-ETH 2)",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru">
      <body>
        <Web3Provider>
          <Header />
          <main className="container">{children}</main>
        </Web3Provider>
      </body>
    </html>
  );
}
