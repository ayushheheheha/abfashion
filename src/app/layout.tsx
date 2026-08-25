import type { Metadata } from "next";
import "./globals.css";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ToastProvider } from "@/context/ToastContext";
import { WishlistProvider } from "@/context/WishlistContext";
import { CartProvider } from "@/context/CartContext";
import { ToastContainer } from "@/components/ui/Toast";

export const metadata: Metadata = {
  title: "ABFASHION — Tradition, Made Yours | Men's Traditional Fashion",
  description:
    "Discover ABFASHION's handcrafted royal sherwanis, festive kurta sets, modern Indo-Western achkans, and Banarasi silk Nehru jackets. Timeless Indian traditional menswear.",
  keywords: [
    "ABFASHION",
    "Men traditional clothing",
    "Sherwanis",
    "Kurta Sets",
    "Indo-Western",
    "Nehru Jackets",
    "Wedding Wear",
    "Indian Groom Wear",
    "Festive Menswear",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-ivory text-charcoal">
        <ToastProvider>
          <WishlistProvider>
            <CartProvider>
              <AnnouncementBar />
              <Navbar />
              <main className="flex-1">{children}</main>
              <Footer />
              <ToastContainer />
            </CartProvider>
          </WishlistProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
