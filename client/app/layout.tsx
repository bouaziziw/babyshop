import type { Metadata } from "next";
import "./globals.css";
import Header from "../components/common/header/Header";
import Footer from "../components/common/footer/Footer";
import { Toaster } from "sonner";
import AuthInitializer from "@/components/pages/auth/AuthInitializer";
import Head from "next/head";

export const metadata: Metadata = {
  title: "Babyshop | Online shopping places",
  description: "Babyshop for onlne shopping",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </Head>
      <body className={`antialiased`}>
        <AuthInitializer />
        <Header />
        <div className="bg-babyshopLightBg min-h-screen pb-20">{children}</div>
        <Footer />
        <Toaster
          position="bottom-right"
          toastOptions={{
            className: "rounded-lg shadow-lg border",
            duration: 4000,
          }}
        />
      </body>
    </html>
  );
}
