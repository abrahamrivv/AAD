import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const display = Geist({ variable:"--font-display", subsets:["latin"] });
const mono = Geist_Mono({ variable:"--font-mono", subsets:["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://adopta.digitalizados.co"),
  title: "Adopta un árbol con Digitalizados",
  description: "Digitalizados planta un árbol en tu casa en Monterrey. Tú lo adoptas y lo cuidas.",
  icons: { icon:"/digitalizados-logo.png", shortcut:"/digitalizados-logo.png" },
  openGraph: { title:"Adopta un árbol con Digitalizados", description:"Una acción local y concreta en Monterrey.", type:"website", images:[{url:"/og.png",width:1200,height:630,alt:"Adopta un árbol con Digitalizados en Monterrey"}] },
  twitter: { card:"summary_large_image", title:"Adopta un árbol con Digitalizados", description:"Una acción local y concreta en Monterrey.", images:["/og.png"] }
};

export default function RootLayout({children}:{children:React.ReactNode}) {
  return <html lang="es"><body className={`${display.variable} ${mono.variable}`}>{children}</body></html>;
}
