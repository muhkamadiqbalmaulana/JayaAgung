import type { Metadata, Viewport } from "next";
import { Inter, Lora, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { siteConfig } from "@/lib/config";
import { ToastProvider } from "@/components/ui/toast";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });
const lora = Lora({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-lora", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: "JayaAgung | Furniture Kayu Jati Premium", template: "%s | JayaAgung" },
  description:
    "Katalog furniture kayu jati, pesanan custom sesuai ukuran ruangmu, dan pelacakan pengerjaan dengan kode pesanan. Harga disepakati lewat WhatsApp.",
  openGraph: {
    type: "website",
    siteName: "JayaAgung",
    locale: "id_ID",
    images: [{ url: "/images/hero-1.jpg", width: 830, height: 700 }],
  },
  icons: { icon: "/icon.png", apple: "/icon.png" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#FFFFFF",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${inter.variable} ${lora.variable} ${jakarta.variable}`}>
      <body>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}