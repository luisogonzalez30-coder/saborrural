import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "./sr.css";
import "./sr-lite.css";
import "./sr-extra.css";

const head = localFont({ src: "./fonts/bricolage800.ttf", weight: "800", variable: "--f-head", display: "swap" });
const body = localFont({
  src: [{ path: "./fonts/hanken600.ttf", weight: "600" }, { path: "./fonts/hanken700.ttf", weight: "700" }],
  variable: "--f-body", display: "swap",
});
const script = localFont({ src: "./fonts/caveat700.ttf", weight: "700", variable: "--f-script", display: "swap" });

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://sabor-rural-web-redes8.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: "Sabor Rural · Cafetería y pastelería en Licantén", template: "%s · Sabor Rural" },
  description: "Tortas por encargo, kuchen, pastelería y café en Ruta J-60 km 95, Licantén. Cotiza por WhatsApp y retira gratis en el local.",
  alternates: { canonical: "./" },
  keywords: ["cafetería en Licantén", "pastelería en Licantén", "tortas por encargo Licantén", "kuchen Licantén", "café de especialidad Maule", "Sabor Rural"],
  openGraph: { type: "website", locale: "es_CL", siteName: "Sabor Rural", images: ["/img/terraza.jpg"] },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } : undefined,
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0C0D0F" };

const LD = {
  "@context": "https://schema.org", "@type": "CafeOrCoffeeShop", name: "Sabor Rural", url: SITE,
  telephone: "+56992101764", image: SITE + "/img/terraza.jpg",
  address: { "@type": "PostalAddress", streetAddress: "Ruta J-60 km 95", addressLocality: "Licantén", addressRegion: "Maule", addressCountry: "CL" },
  openingHoursSpecification: [
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "09:00", closes: "21:00" },
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Saturday", "Sunday"], opens: "14:00", closes: "21:00" },
  ],
  geo: { "@type": "GeoCoordinates", latitude: -35.0151633, longitude: -72.0566182 },
  hasMap: "https://www.google.com/maps/place/Sabor+Rural/@-35.0151633,-72.0566182,17z",
  areaServed: "Licantén, Región del Maule",
  servesCuisine: ["Café", "Pastelería", "Sándwiches"],
  sameAs: ["https://www.instagram.com/sabor_rural/", "https://www.google.com/maps/place/Sabor+Rural/@-35.0151633,-72.0566182,17z"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-CL" className={`${head.variable} ${body.variable} ${script.variable}`}>
      <body>{children}<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(LD) }} /></body>
    </html>
  );
}
