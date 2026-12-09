import type { Metadata } from "next";
import { Inter as FontSans } from "next/font/google";
import "@/app/globals.css";
import { cn } from "@/lib/utils";
import { ToastContainer } from "react-toastify";
import AppProvider from "@/components/app-provider";
import "@ant-design/v5-patch-for-react-19";

const fontSans = FontSans({
  subsets: ["latin"],
  variable: "--font-sans",
});
export const metadata: Metadata = {
  title: "HERAMO - Hệ thống nhượng quyền & ứng dụng giặt ủi vệ sinh cao cấp 4.0",
  description:
    "HERAMO cung cấp dịch vụ giặt ủi, giặt hấp, vệ sinh giày, sofa, nệm, rèm, thảm và máy lạnh cao cấp 4.0 giao nhận tận nơi tại TP. HCM.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body
        className={cn(
          "min-h-screen bg-background font-sans antialiased",
          fontSans.variable
        )}
      >
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
