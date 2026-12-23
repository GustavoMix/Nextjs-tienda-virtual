import type { Metadata } from "next";
import { Gabarito } from "next/font/google";
import "./globals.css";

const gabarito = Gabarito({
  variable: "--font-gabarito",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Mi Tienda",
  description: "Productos disponibles. Pide directo por WhatsApp.",
};

// Aplica el tema antes de pintar: oscuro por defecto, salvo que el usuario elija claro
const themeScript = `try{var t=localStorage.getItem("tema");document.documentElement.classList.toggle("dark",t!=="claro")}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      suppressHydrationWarning
      className={`dark ${gabarito.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
