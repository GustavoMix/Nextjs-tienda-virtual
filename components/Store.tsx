"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { STATUSES, statusOf, type Product, type Status } from "@/lib/products";
import { contactWhatsAppUrl, money, productWhatsAppUrl, reservedWhatsAppUrl, similarWhatsAppUrl } from "@/lib/whatsapp";
import { STORE_HEADLINE, STORE_INFO, STORE_NAME } from "@/lib/config";
import ThemeToggle from "./ThemeToggle";
import { Photo, WaIcon } from "./ui";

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
        placeholder="Buscar producto"
        aria-label="Buscar producto"
        className="h-11 w-full rounded-full bg-white pl-11 pr-4 text-base outline-none ring-1 ring-stone-200 placeholder:text-stone-500 focus:ring-2 focus:ring-lana dark:bg-stone-900 dark:ring-stone-800 dark:placeholder:text-stone-400"
      />
    </label>
  );
}

// Portada: las 4 categorías con más productos disponibles, cada una con la foto de su primer producto
function Hero({ products, onPick }: { products: Product[]; onPick: (category: string) => void }) {
  const groups = new Map<string, Product[]>();
  for (const p of products) if (p.category) groups.set(p.category, [...(groups.get(p.category) ?? []), p]);
  const top = [...groups].sort((a, b) => b[1].length - a[1].length).slice(0, 4);

  return (
    <section className={`${GUTTER} grid gap-x-12 gap-y-5 pb-6 pt-3 lg:grid-cols-[2fr_3fr] lg:pt-4`}>
      <div className="lg:self-center">
        <h1 className="max-w-[16ch] text-balance text-[2.5rem] font-extrabold leading-none tracking-tight sm:text-6xl lg:text-5xl xl:text-6xl 2xl:text-7xl min-[1900px]:text-8xl">
          {STORE_HEADLINE}
        </h1>
        <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-[15px] text-stone-600 dark:text-stone-300 lg:mt-6 lg:text-lg">
          {STORE_INFO.map((s) => (
            <li key={s.title}>{s.short}</li>
          ))}
        </ul>
      </div>
      {top.length > 1 && (
        <div className="flex gap-2 sm:gap-4">
          {top.map(([name, items]) => (
            <button key={name} onClick={() => onPick(name)} className="group flex min-w-0 flex-1 flex-col rounded-2xl text-left">
              <span className="block aspect-square w-full overflow-hidden rounded-2xl">
                <Photo url={items[0].images[0]} alt="" className="h-full w-full transition duration-300 group-hover:scale-105" />
              </span>
              <span className="mt-2 text-[13px] font-bold leading-tight sm:text-lg lg:text-base xl:text-xl">{name}</span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

function Card({ p }: { p: Product }) {
  const st = statusOf(p);
  const soldOut = st === "vendido";
  const reserved = st === "reservado";
  const off = st === "disponible" && p.oldPrice && p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
  const badge = "absolute left-2 top-2 rounded-lg px-2 py-0.5 text-sm font-bold sm:left-3 sm:top-3 sm:px-2.5 sm:py-1 sm:text-base";

  return (
    <article className="group flex min-w-0 flex-col overflow-hidden rounded-2xl bg-white dark:bg-stone-900">
      <Link href={`/producto/${p.id}`} className="relative block overflow-hidden" aria-label={`Ver ${p.name}`}>
        <Photo
          url={p.images[0]}
          alt={p.name}
          className={`aspect-square w-full transition duration-300 group-hover:scale-[1.03] ${soldOut ? "opacity-60 grayscale" : reserved ? "opacity-80" : ""}`}
        />
        {soldOut ? (
          <span className={`${badge} bg-stone-950 text-white`}>Vendido</span>
        ) : reserved ? (
          <span className={`${badge} bg-lana text-stone-950`}>Reservado</span>
        ) : off > 0 ? (
          <span className={`${badge} bg-lana text-stone-950`}>-{off}%</span>
        ) : null}
      </Link>
      <div className="flex flex-1 flex-col p-3 sm:p-4 xl:p-5">
        <Link href={`/producto/${p.id}`}>
          <h2 className="line-clamp-2 text-base font-bold leading-tight sm:text-xl xl:text-2xl">
            {p.brand && <span className="text-stone-500 dark:text-stone-400">{p.brand} </span>}
            {p.name}
          </h2>
          <p className="mt-1 text-[13px] leading-snug text-stone-500 dark:text-stone-400 sm:text-base">
            {p.measure && <span className="block">{p.measure.split("·")[0].trim()}</span>}
            {p.condition && <span className="block">{p.condition}</span>}
          </p>
        </Link>
        <div className="mt-auto flex flex-wrap items-end justify-between gap-2 pt-3">
          <p className="whitespace-nowrap text-xl font-extrabold leading-none tabular-nums sm:text-2xl xl:text-3xl">
            {money(p.price)}
            {off > 0 && (
              <s className="ml-1.5 text-[13px] font-medium text-stone-500 dark:text-stone-400 sm:text-base">{money(p.oldPrice!)}</s>
            )}
          </p>
          <a
            href={soldOut ? similarWhatsAppUrl(p) : reserved ? reservedWhatsAppUrl(p) : productWhatsAppUrl(p)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={
              soldOut ? `Preguntar por algo parecido a ${p.name}` : reserved ? `Avisarme si se libera ${p.name}` : `Pedir ${p.name} por WhatsApp`
            }
            className={`flex h-11 flex-1 items-center justify-center gap-1.5 rounded-full px-4 text-[15px] font-bold transition active:scale-95 sm:flex-none sm:px-5 ${
              soldOut
                ? "bg-stone-200 text-stone-900 hover:bg-stone-300 dark:bg-stone-800 dark:text-stone-100 dark:hover:bg-stone-700"
                : reserved
                  ? "bg-lana text-stone-950 hover:brightness-95"
                  : "bg-[#25D366] text-stone-950 hover:brightness-95"
            }`}
          >
            <WaIcon className="h-5 w-5" /> {soldOut ? "Similar" : reserved ? "Avisarme" : "Pedir"}
          </a>
        </div>
      </div>
    </article>
  );
}

// El aviso ocupa las columnas que queden libres en la última fila; si no queda ninguna, va como franja debajo.
const MD_SPAN = ["md:col-span-3", "md:col-span-2", "md:col-span-1"];
const LG_SPAN = ["lg:col-span-4 lg:flex-row lg:items-center lg:justify-between", "lg:col-span-3", "lg:col-span-2", "lg:col-span-1"];

function Ask({ count }: { count: number }) {
  return (
    <aside
      className={`col-span-full flex flex-col items-start justify-end gap-5 rounded-2xl bg-lana p-6 text-stone-950 lg:p-8 ${MD_SPAN[count % 3]} ${LG_SPAN[count % 4]}`}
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
        className="flex h-12 shrink-0 items-center gap-2 rounded-full bg-stone-950 px-6 text-base font-bold text-white transition hover:bg-stone-800"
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
      (p.name + " " + p.description).toLowerCase().includes(q.trim().toLowerCase())
  );

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 dark:bg-stone-950 dark:text-stone-100">
      <header className="sticky top-0 z-10 bg-stone-50 dark:bg-stone-950">
        <div className={`${GUTTER} flex h-16 items-center gap-2 sm:gap-3 lg:h-[72px]`}>
          <p className="min-w-0 flex-1 truncate text-xl font-extrabold tracking-tight lg:text-2xl">{STORE_NAME}</p>
          <Search value={q} onChange={setQ} className="hidden w-full max-w-md md:flex" />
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
      </header>

      <Hero products={products.filter((p) => statusOf(p) === "disponible")} onPick={pickCategory} />

      <main ref={list} className={`${GUTTER} scroll-mt-16 pb-8 pt-2 lg:pt-6`}>
        <Search value={q} onChange={setQ} className="mb-3 flex md:hidden" />

        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div role="tablist" aria-label="Estado" className="flex gap-5 sm:gap-8">
            {STATUSES.map((st) => {
              const active = tab === st.id;
              return (
                <button
                  key={st.id}
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(st.id)}
                  className={`border-b-[3px] py-2 text-base font-bold transition sm:text-xl ${
                    active
                      ? "border-lana"
                      : "border-transparent text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100"
                  }`}
                >
                  {st.plural} <span className="font-medium tabular-nums">{count(st.id)}</span>
                </button>
              );
            })}
          </div>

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
        </div>

        {shown.length === 0 && (
          <p className="py-10 text-lg text-stone-500 dark:text-stone-400">
            {q || cat !== "Todos"
              ? "No hay productos con esa búsqueda en esta pestaña."
              : tab === "reservado"
                ? "No hay productos reservados ahora."
                : tab === "vendido"
                  ? "Todavía no hay vendidos."
                  : "No hay productos disponibles ahora."}
          </p>
        )}

        {/* 2 columnas en celular, 3 en tablet, 4 en computadora */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-3 lg:mt-5 lg:grid-cols-4 lg:gap-5">
          {shown.map((p) => (
            <Card key={p.id} p={p} />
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
