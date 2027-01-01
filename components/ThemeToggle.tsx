"use client";

export default function ThemeToggle() {
  const toggle = () => {
    const dark = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", dark);
    try {
      localStorage.setItem("tema", dark ? "oscuro" : "claro");
    } catch {}
  };
  return (
    <button
      onClick={toggle}
      aria-label="Cambiar modo claro / oscuro"
      title="Modo claro / oscuro"
      className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-stone-100 text-lg transition hover:bg-stone-200 dark:bg-stone-900 dark:hover:bg-stone-800"
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current dark:hidden" aria-hidden>
        <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
      </svg>
      <svg viewBox="0 0 24 24" className="hidden h-5 w-5 fill-current stroke-current dark:block" strokeWidth="2" strokeLinecap="round" aria-hidden>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5" />
      </svg>
    </button>
  );
}
