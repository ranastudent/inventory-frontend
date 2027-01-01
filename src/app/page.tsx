import type { Metadata } from "next";
import { Landing } from "@/components/landing/Landing";

const WEB = "https://stocksathi-web.onrender.com";

export const metadata: Metadata = {
  metadataBase: new URL(WEB),
  title: "StockSathi – Free inventory, POS and due management for shops in Bangladesh",
  description:
    "Stock, sales, purchases and customer dues (baki) in one simple app, in Bangla and English. Barcode POS, reports, free Gemini AI, PWA and Android app.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "StockSathi",
    title: "StockSathi – inventory and POS for shops in Bangladesh",
    description: "Stock, sales, purchases and dues in one simple app, in Bangla and English. Watch the 4-minute guide.",
    images: [{ url: "/videos/stocksathi-guide-poster.jpg", width: 1280, height: 720, alt: "How to use StockSathi" }]
  },
  twitter: { card: "summary_large_image", images: ["/videos/stocksathi-guide-poster.jpg"] }
};

// Signed-in visitors go straight to the dashboard: this runs before the page
// paints, so they see a short loader instead of the landing page.
const AUTHED = `try{if(localStorage.getItem("inv_token"))document.documentElement.dataset.authed="1"}catch(e){}`;

export default function Home() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: AUTHED }} />
      <Landing />
    </>
  );
}
