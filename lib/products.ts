export type Condition = "Nuevo" | "Como nuevo" | "Buen estado" | "Usado";
export const CONDITIONS: Condition[] = ["Nuevo", "Como nuevo", "Buen estado", "Usado"];

export type Status = "disponible" | "reservado" | "vendido";
export const STATUSES: { id: Status; label: string; plural: string }[] = [
  { id: "disponible", label: "Disponible", plural: "Disponibles" },
  { id: "reservado", label: "Reservado", plural: "Reservados" },
  { id: "vendido", label: "Vendido", plural: "Vendidos" },
];
export const statusOf = (p: Product): Status => p.status ?? "disponible";

// Porcentaje de descuento (0 si no está en oferta)
export const discountOf = (p: Product) =>
  p.oldPrice && p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;

export type Product = {
  id: string; // también es el link: /producto/<id>  (sin espacios ni tildes)
  name: string;
  brand?: string;
  category?: string;
  price: number;
  oldPrice?: number; // precio anterior tachado (opcional, para ofertas)
  description: string;
  images: string[]; // 1 a 3 fotos: "/productos/mi-foto.jpg" (carpeta public/productos) o URL completa
  condition?: Condition; // estado del producto (segunda mano)
  measure?: string; // medida fija, ej. "Talla 40" o "45 cm de alto"
  stock?: number; // 1 = "Única unidad"
  sizes?: string[]; // opcional: tallas para elegir (productos nuevos con varias tallas)
  colors?: string[]; // opcional: colores para elegir
  status?: Status; // "disponible" (por defecto), "reservado" o "vendido"
};

// 👇 Productos de DEMOSTRACIÓN (dibujos de ejemplo en public/productos). Reemplázalos por los tuyos.
const PRODUCTS: Product[] = [
  {
    id: "audifonos-inalambricos",
    name: "Audífonos inalámbricos",
    category: "Electrónica",
    price: 150,
    oldPrice: 220,
    condition: "Nuevo",
    stock: 1,
    description: "Se conectan por Bluetooth. Almohadillas suaves y buena batería.",
    images: ["/productos/demo-audifonos.svg"],
  },
  {
    id: "zapatillas-rojas",
    name: "Zapatillas rojas",
    category: "Ropa y accesorios",
    price: 180,
    condition: "Como nuevo",
    measure: "Talla 40",
    stock: 1,
    description: "Livianas y cómodas para el día a día.",
    images: ["/productos/demo-zapatillas.svg"],
  },
  {
    id: "lampara-de-mesa",
    name: "Lámpara de mesa",
    category: "Hogar",
    price: 85,
    condition: "Buen estado",
    measure: "45 cm de alto",
    stock: 1,
    description: "Luz cálida para el velador o el escritorio.",
    images: ["/productos/demo-lampara.svg"],
  },
  {
    id: "pelota-de-futbol",
    name: "Pelota de fútbol",
    category: "Deportes",
    price: 70,
    oldPrice: 100,
    condition: "Nuevo",
    measure: "Número 5",
    stock: 1,
    description: "Para cancha o para la calle. Se entrega inflada.",
    images: ["/productos/demo-pelota.svg"],
  },
  {
    id: "mochila-azul",
    name: "Mochila azul",
    category: "Ropa y accesorios",
    price: 120,
    condition: "Como nuevo",
    measure: "25 litros",
    stock: 1,
    description: "Dos bolsillos laterales y uno al frente. Entra una laptop.",
    images: ["/productos/demo-mochila.svg"],
  },
  {
    id: "manta-galaxia",
    name: "Manta Galaxia",
    category: "Hogar",
    price: 120,
    oldPrice: 220,
    condition: "Como nuevo",
    measure: "1½ plazas · 150×200 cm",
    stock: 1,
    description: "Polar suave con estrellas y planetas. Usada pocas veces.",
    images: ["/productos/manta-galaxia-1.svg", "/productos/manta-galaxia-2.svg", "/productos/manta-galaxia-3.svg"],
  },
  {
    id: "parlante-bluetooth",
    name: "Parlante Bluetooth",
    category: "Electrónica",
    price: 200,
    condition: "Buen estado",
    stock: 1,
    description: "Buen volumen para reuniones en casa. Incluye cable de carga.",
    images: ["/productos/demo-parlante.svg"],
  },
  {
    id: "olla-roja",
    name: "Olla con tapa",
    category: "Hogar",
    price: 95,
    condition: "Nuevo",
    measure: "5 litros",
    stock: 1,
    description: "Con dos asas y tapa. Sirve para cocina a gas.",
    images: ["/productos/demo-olla.svg"],
  },
  {
    id: "manta-gamer",
    name: "Manta Gamer",
    category: "Hogar",
    price: 110,
    condition: "Como nuevo",
    measure: "1½ plazas · 150×200 cm",
    status: "reservado",
    stock: 1,
    description: "Con controles de videojuego. Perfecta para el cuarto o el sofá.",
    images: ["/productos/manta-gamer-1.svg", "/productos/manta-gamer-2.svg", "/productos/manta-gamer-3.svg"],
  },
  {
    id: "reloj-de-cuero",
    name: "Reloj con correa de cuero",
    category: "Ropa y accesorios",
    price: 160,
    condition: "Como nuevo",
    status: "vendido",
    stock: 1,
    description: "Clásico, con correa ajustable y pila nueva.",
    images: ["/productos/demo-reloj.svg"],
  },
];

// Toda la tienda lee los productos desde aquí.
// Cuando metas Supabase solo cambias el cuerpo de estas funciones (ver README).
export async function getProducts(): Promise<Product[]> {
  return PRODUCTS;
}

// Para el final de cada ficha: disponibles, primero los de la misma categoría
export async function getRelated(p: Product, max = 4): Promise<Product[]> {
  const others = (await getProducts()).filter((x) => x.id !== p.id && statusOf(x) === "disponible");
  const same = (x: Product) => Number(!!p.category && x.category === p.category);
  return others.sort((a, b) => same(b) - same(a)).slice(0, max);
}

export async function getProduct(id: string): Promise<Product | undefined> {
  return PRODUCTS.find((p) => p.id === id);
}
