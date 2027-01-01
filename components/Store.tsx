"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { discountOf, STATUSES, statusOf, type Product, type Status } from "@/lib/products";
import { contactWhatsAppUrl } from "@/lib/whatsapp";
import { STORE_NAME } from "@/lib/config";
import ThemeToggle from "./ThemeToggle";
import Hero from "./Hero";
import ProductCard from "./ProductCard";
import { WaIcon } from "./ui";

// Búsqueda sin importar tildes ni mayúsculas: "audifonos" encuentra "Audífonos"
const plain = (s: string) => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");

const SORTS: { label: string; compare: (a: Product, b: Product) => number }[] = [
  { label: "Orden de la tienda", compare: () => 0 },
  { label: "Precio más bajo", compare: (a, b) => a.price - b.price },
  { label: "Precio más alto", compare: (a, b) => b.price - a.price },
  { label: "Mayor descuento", compare: (a, b) => discountOf(b) - discountOf(a) },
];

// Todo el sitio usa el ancho completo de la pantalla con este margen
const GUTTER = "px-3 sm:px-6 lg:px-10";

function Search({ value, onChange, className }: { value: string; onChange: (v: string) => void; className: string }) {
  return (
    <label className={`relative items-center ${className}`}>
      <svg viewBox="0 0 24 24" className="pointer-events-none absolute left-4 h-5 w-5 fill-none stroke-stone-500 dark:stroke-stone-400" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
        <circle cx="11" cy="11" r="6.5" />
        <path d="m16 16 4.5 4.5" />
      </svg>
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="¿Qué estás buscando?"
        aria-label="Buscar producto"
        className="h-11 w-full rounded-full bg-white pl-11 pr-4 text-base outline-none ring-1 ring-stone-200 placeholder:text-stone-500 focus:ring-2 focus:ring-oferta dark:bg-stone-900 dark:ring-stone-800 dark:placeholder:text-stone-400"
      />
    </label>
  );
}

// El aviso ocupa las columnas que queden libres en la última fila; si no queda ninguna, va como franja debajo.
const MD_SPAN = ["md:col-span-3", "md:col-span-2", "md:col-span-1"];
const LG_SPAN = ["lg:col-span-4 lg:flex-row lg:items-center lg:justify-between", "lg:col-span-3", "lg:col-span-2", "lg:col-span-1"];

function Ask({ count }: { count: number }) {
  return (
    <aside
      className={`col-span-full flex flex-col items-start justify-end gap-5 rounded-2xl bg-white p-6 dark:bg-stone-900 lg:mb-6 lg:p-8 ${MD_SPAN[count % 3]} ${LG_SPAN[count % 4]}`}
    >
      <div>
        <h2 className="max-w-[20ch] text-balance text-2xl font-extrabold leading-tight sm:text-3xl xl:text-4xl">¿No encuentras lo que buscas?</h2>
        <p className="mt-2 max-w-[44ch] text-pretty text-base leading-snug sm:text-lg">
          Dinos qué producto necesitas y te respondemos si lo tenemos.
        </p>
      </div>
      <a
        href={contactWhatsAppUrl()}
        target="_blank"
        rel="noopener noreferrer"
        className="flex h-12 shrink-0 items-center gap-2 rounded-full bg-stone-900 px-6 text-base font-bold text-white transition hover:bg-stone-700 dark:bg-stone-100 dark:text-stone-950 dark:hover:bg-white"
      >
        <WaIcon className="h-5 w-5" /> Preguntar
      </a>
    </aside>
  );
}

export default function Store({ products }: { products: Product[] }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("Todos");
  const [tab, setTab] = useState<Status>("disponible");
  const [sort, setSort] = useState(0);
  const list = useRef<HTMLElement>(null);
  const pickCategory = (c: string) => {
    setQ("");
    setTab("disponible");
    setCat(c);
    list.current?.scrollIntoView({ behavior: "smooth" });
  };
  const count = (st: Status) => products.filter((p) => statusOf(p) === st).length;
  const cats = useMemo(
    () => ["Todos", ...Array.from(new Set(products.map((p) => p.category).filter(Boolean) as string[]))],
    [products]
  );
  const shown = products.filter(
    (p) =>
      statusOf(p) === tab &&
      (cat === "Todos" || p.category === cat) &&
      plain(`${p.name} ${p.brand ?? ""} ${p.category ?? ""} ${p.description}`).includes(plain(q.trim()))
  ).sort(SORTS[sort].compare);

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 dark:bg-stone-950 dark:text-stone-100">
      <header className="sticky top-0 z-10 bg-stone-50 dark:bg-stone-950">
        <div className={`${GUTTER} flex h-16 items-center gap-2 sm:gap-3 lg:h-[72px]`}>
          <p className="min-w-0 flex-1 truncate text-xl md:max-w-60 md:flex-none md:pr-4 lg:pr-8 font-extrabold tracking-tight lg:text-2xl">{STORE_NAME}</p>
          <Search value={q} onChange={setQ} className="hidden w-full max-w-2xl md:flex" />
          <span className="hidden md:block md:flex-1" />
          <ThemeToggle />
          <a
            href={contactWhatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Escríbenos por WhatsApp"
            className="flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-[#25D366] px-3 text-[15px] font-bold text-stone-950 transition hover:brightness-95 sm:px-5"
          >
            <WaIcon className="h-5 w-5" /> <span className="hidden min-[380px]:inline">Escríbenos</span>
          </a>
        </div>
        <div className={`${GUTTER} pb-3 md:hidden`}>
          <Search value={q} onChange={setQ} className="flex" />
        </div>
      </header>

      {/* Al buscar se oculta la portada para que los resultados queden a la vista */}
      {!q.trim() && (
        <Hero products={products.filter((p) => statusOf(p) === "disponible")} onPick={pickCategory} className={GUTTER} />
      )}

      <main ref={list} className={`${GUTTER} scroll-mt-28 pb-8 pt-2 md:scroll-mt-16`}>
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div role="tablist" aria-label="Estado" className="flex gap-5 sm:gap-8">
            {STATUSES.map((st) => {
              const active = tab === st.id;
              return (
                <button
                  key={st.id}
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(st.id)}
                  className={`whitespace-nowrap border-b-[3px] py-2 text-base font-bold transition sm:text-xl ${
                    active
                      ? "border-oferta"
                      : "border-transparent text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100"
                  }`}
                >
                  {st.plural} <span className="font-medium">{count(st.id)}</span>
                </button>
              );
            })}
          </div>

          <div className="flex min-w-0 flex-col gap-3 md:flex-row md:items-center md:justify-between">
          {cats.length > 2 && (
            <div className="-mx-3 flex gap-2 overflow-x-auto px-3 py-1 [scrollbar-width:none] sm:mx-0 sm:px-1">
              {cats.map((c) => (
                <button
                  key={c}
                  aria-pressed={c === cat}
                  onClick={() => setCat(c)}
                  className={`h-10 shrink-0 rounded-full px-4 text-[15px] font-semibold transition ${
                    c === cat
                      ? "bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-950"
                      : "bg-white text-stone-600 hover:bg-stone-200 dark:bg-stone-900 dark:text-stone-300 dark:hover:bg-stone-800"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          )}
            <div className="flex items-center justify-between gap-3">
              <p aria-live="polite" className="text-[15px] text-stone-500 dark:text-stone-400 md:sr-only">
                {shown.length} {shown.length === 1 ? "producto" : "productos"}
              </p>
              <select
                value={sort}
                onChange={(e) => setSort(Number(e.target.value))}
                aria-label="Ordenar productos"
                className="h-10 shrink-0 rounded-full border-r-[12px] border-transparent bg-white pl-4 text-[15px] font-semibold dark:bg-stone-900"
              >
                {SORTS.map((o, i) => (
                  <option key={o.label} value={i}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {shown.length === 0 && (
          <div className="flex flex-wrap items-center gap-4 py-10 text-lg text-stone-500 dark:text-stone-400">
            <p>
            {q || cat !== "Todos"
              ? "No hay productos con esa búsqueda en esta pestaña."
              : tab === "reservado"
                ? "No hay productos reservados ahora."
                : tab === "vendido"
                  ? "Todavía no hay vendidos."
                  : "No hay productos disponibles ahora."}
            </p>
            {(q || cat !== "Todos" || tab !== "disponible") && (
              <button
                onClick={() => {
                  setQ("");
                  setCat("Todos");
                  setTab("disponible");
                }}
                className="h-11 rounded-full bg-stone-900 px-5 text-base font-bold text-white dark:bg-stone-100 dark:text-stone-950"
              >
                Ver todos los productos
              </button>
            )}
          </div>
        )}

        {/* 2 columnas en celular, 3 en tablet, 4 en computadora */}
        <div className="mt-4 grid grid-cols-2 gap-x-2.5 gap-y-3 sm:gap-x-4 md:grid-cols-3 lg:mt-5 lg:grid-cols-4 lg:gap-5">
          {shown.map((p) => (
            <ProductCard key={p.id} p={p} />
          ))}
          <Ask count={shown.length} />
        </div>

        <footer className="mt-8 flex flex-wrap justify-between gap-3 text-sm text-stone-500 dark:text-stone-400">
          <p>{STORE_NAME}</p>
          <Link href="/admin" className="hover:underline">
            Ingresar como admin
          </Link>
        </footer>
      </main>
    </div>
  );
}
