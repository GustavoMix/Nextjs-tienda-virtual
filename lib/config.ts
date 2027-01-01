// Configuración de la tienda. Cambia estos valores a los tuyos.
export const STORE_NAME = "Mi Tienda";
// Título grande de la portada
export const STORE_HEADLINE = "De todo un poco, a buen precio";

// Número con código de país (Bolivia = 591), solo dígitos.
export const WHATSAPP_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "59179592228";

export const CURRENCY = "BOB";
export const LOCALE = "es-BO";

// Prefijo para rutas de imágenes cuando el sitio vive en una subcarpeta (GitHub Pages)
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

// Línea corta que aparece en cada producto (cámbiala por la tuya)
export const STORE_INFO = [
  { icon: "🚚", title: "Entregas", short: "Envíos a todo Bolivia" },
  { icon: "💵", title: "Pago", short: "Efectivo o QR" },
  { icon: "✅", title: "Revisión", short: "Productos revisados" },
];

// Dirección pública de la tienda (se usa para poner el link del producto en el mensaje de WhatsApp)
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "";

// Pasos de "cómo comprar" que se ven en la portada
export const STORE_STEPS = [
  { title: "Elige", text: "Mira las fotos, el estado y el precio." },
  { title: "Pide por WhatsApp", text: "El mensaje ya va escrito, solo envíalo." },
  { title: "Recibe", text: "Envíos a todo Bolivia. Pagas en efectivo o QR." },
];
