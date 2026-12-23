import Link from "next/link";
import { discountOf, statusOf, type Product } from "@/lib/products";
import { money, productWhatsAppUrl, reservedWhatsAppUrl, similarWhatsAppUrl } from "@/lib/whatsapp";
import { Photo, WaIcon } from "./ui";

export default function ProductCard({ p }: { p: Product }) {
  const st = statusOf(p);
  const soldOut = st === "vendido";
  const reserved = st === "reservado";
  const off = st === "disponible" ? discountOf(p) : 0;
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
          <span className={`${badge} bg-oferta text-stone-950`}>-{off}%</span>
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
        <div className="mt-auto flex flex-col gap-2.5 pt-3 xl:flex-row xl:items-end xl:justify-between">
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
            className={`flex h-11 items-center justify-center gap-1.5 rounded-full px-4 text-[15px] font-bold transition active:scale-95 sm:px-5 ${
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
