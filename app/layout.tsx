import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const playfairDisplay = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "AyuAdelia MakeUp | Booking Makeup Palangka Raya (Demo)",
  description:
    "Demo portofolio booking makeup AyuAdelia MakeUp Palangka Raya untuk Wedding, Engagement, Party, dan Graduation.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${playfairDisplay.variable} ${plusJakartaSans.variable} scroll-smooth antialiased`}
    >
      <body className="min-h-screen bg-[#FAF7F5] text-[#18181B] font-sans selection:bg-[#E5C76B] selection:text-[#18181B]">
        {children}
      </body>
    </html>
  );
}
