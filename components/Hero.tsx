"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { discountOf, type Product } from "@/lib/products";
import { money, productWhatsAppUrl } from "@/lib/whatsapp";
import { STORE_HEADLINE, STORE_STEPS } from "@/lib/config";
import { Photo, WaIcon } from "./ui";

const SECONDS = 6;

// Panel grande: rota entre los productos con mayor descuento (o los primeros, si no hay ofertas)
function Offers({ products }: { products: Product[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const cur = Math.min(i, products.length - 1);
  const p = products[cur];
  const off = discountOf(p);

  useEffect(() => {
    if (paused || products.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setI((cur + 1) % products.length), SECONDS * 1000);
    return () => clearTimeout(t);
  }, [cur, paused, products.length]);

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="relative grid min-h-60 grid-cols-[1.1fr_1fr] overflow-hidden rounded-3xl bg-oferta text-stone-950 sm:min-h-80 xl:min-h-0"
    >
      <div className="flex min-w-0 flex-col items-start justify-between gap-4 p-4 sm:p-7 2xl:p-10">
        <div className="min-w-0">
          {off > 0 && (
            <p className="text-[3.4rem] font-black leading-[.85] tracking-[-.05em] sm:text-8xl 2xl:text-[8.5rem] min-[1900px]:text-[11rem]">
              -{off}%
            </p>
          )}
          <h2 className="mt-3 text-xl font-bold leading-tight sm:text-3xl 2xl:text-4xl">
            <Link href={`/producto/${p.id}`}>{p.name}</Link>
          </h2>
          <p className="mt-1 text-2xl font-extrabold sm:text-3xl 2xl:text-4xl">
            {money(p.price)}
            {off > 0 && <s className="ml-2 text-base font-medium sm:text-xl">{money(p.oldPrice!)}</s>}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <a
            href={productWhatsAppUrl(p)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Pedir ${p.name} por WhatsApp`}
            className="flex h-12 items-center gap-2 rounded-full bg-stone-950 px-6 font-bold text-white transition hover:bg-stone-800 active:scale-95"
          >
            <WaIcon /> Pedir
          </a>
          {products.length > 1 && (
            <div className="flex">
              {products.map((x, n) => (
                <button key={x.id} onClick={() => setI(n)} aria-label={`Ver oferta: ${x.name}`} aria-current={n === cur} className="grid h-8 place-items-center px-1">
                  <span className={`block h-2.5 rounded-full bg-stone-950 transition-all duration-300 ${n === cur ? "w-7" : "w-2.5 opacity-40"}`} />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      <Link href={`/producto/${p.id}`} aria-label={`Ver ${p.name}`} className="relative block">
        {products.map((x, n) => (
          <Photo
            eager
            key={x.id}
            url={x.images[0]}
            alt=""
            className={`absolute inset-0 h-full w-full transition duration-700 ${n === cur ? "" : "scale-110 opacity-0"}`}
          />
        ))}
      </Link>
    </div>
  );
}

export default function Hero({
  products,
  onPick,
  className,
}: {
  products: Product[];
  onPick: (category: string) => void;
  className: string;
}) {
  // Las 4 categorías con más productos disponibles, cada una con la foto de su primer producto
  const groups = new Map<string, Product[]>();
  for (const p of products) if (p.category) groups.set(p.category, [...(groups.get(p.category) ?? []), p]);
  const top = [...groups].sort((a, b) => b[1].length - a[1].length).slice(0, 4);

  const offers = products.filter((p) => discountOf(p) > 0).sort((a, b) => discountOf(b) - discountOf(a));
  const featured = (offers.length ? offers : products).slice(0, 4);

  return (
    <section className={`${className} grid grid-cols-1 gap-4 pb-8 pt-4 sm:gap-6 lg:gap-x-5 lg:gap-y-8 lg:pt-6 xl:grid-cols-2`}>
      <h1 className="max-w-[16ch] text-balance text-[2.5rem] font-extrabold leading-[1.02] tracking-[-.035em] sm:text-6xl xl:self-center 2xl:text-7xl min-[1900px]:text-8xl">
        {STORE_HEADLINE}
      </h1>
      <ol aria-label="Cómo comprar" className="order-last grid gap-4 pt-2 sm:grid-cols-3 sm:gap-5 xl:order-none xl:self-center xl:pt-0">
        {STORE_STEPS.map((step, n) => (
          <li key={step.title} className="flex gap-3 sm:flex-col">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-stone-900 font-bold text-white dark:bg-stone-100 dark:text-stone-950">{n + 1}</span>
            <div>
              <p className="text-base font-bold leading-tight lg:text-lg">{step.title}</p>
              <p className="mt-1 text-pretty text-[15px] leading-snug text-stone-600 dark:text-stone-400">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>

        {featured.length > 0 && <Offers products={featured} />}
        {top.length > 1 && (
          <div className={`grid grid-cols-4 gap-2 sm:gap-4 lg:gap-5 xl:grid-cols-2 ${featured.length ? "" : "xl:col-span-2"}`}>
            {top.map(([name, items]) => (
              <button
                key={name}
                onClick={() => onPick(name)}
                className="group flex min-w-0 flex-col rounded-2xl text-left xl:h-48 xl:flex-row-reverse xl:overflow-hidden xl:bg-white xl:dark:bg-stone-900 2xl:h-56 min-[1900px]:h-72"
              >
                <span className="block aspect-square w-full overflow-hidden rounded-2xl xl:w-[56%] xl:shrink-0 xl:rounded-none xl:aspect-auto">
                  <Photo eager url={items[0].images[0]} alt="" className="h-full w-full transition duration-300 group-hover:scale-105" />
                </span>
                <span className="mt-2 min-w-0 flex-1 text-[13px] font-bold leading-tight sm:text-lg xl:mt-0 xl:flex xl:flex-col xl:justify-end xl:self-stretch xl:p-4 xl:text-xl 2xl:p-6 min-[1900px]:text-3xl">
                  {name}
                  <span className="hidden text-base font-medium text-stone-500 dark:text-stone-400 xl:mt-1 xl:block">
                    {items.length} {items.length === 1 ? "producto" : "productos"}
                  </span>
                </span>
              </button>
            ))}
          </div>
        )}
    </section>
  );
}
