"use client";

import { useEffect, useMemo, useState } from "react";

import type { Locale, MenuProduct } from "@/config/restaurant";
import type { MenuCategory } from "@/data/menu";
import type { Dictionary } from "@/lib/i18n";
import { formatMoney, useCart } from "./cart-provider";

const toneClasses = {
  ember: "bg-ember text-white",
  olive: "bg-olive text-white",
  sand: "bg-sand text-ink",
  ink: "bg-ink text-ivory",
} as const;

export function MenuExperience({
  locale,
  dictionary,
  categories,
  products,
  restaurantName,
}: {
  locale: Locale;
  dictionary: Dictionary;
  categories: MenuCategory[];
  products: MenuProduct[];
  restaurantName: string;
}) {
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<MenuProduct | null>(null);

  const visibleProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase(locale);
    return products.filter((product) => {
      const categoryMatches = category === "all" || product.categoryId === category;
      const textMatches =
        !normalizedQuery ||
        product.name[locale].toLocaleLowerCase(locale).includes(normalizedQuery) ||
        product.description[locale].toLocaleLowerCase(locale).includes(normalizedQuery);
      return categoryMatches && textMatches;
    });
  }, [category, locale, products, query]);

  return (
    <>
      <section className="border-b border-ink/10 bg-sand/30">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-ember">
            {restaurantName}
          </p>
          <div className="mt-4 flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="text-5xl font-bold tracking-[-0.06em] sm:text-6xl">
                {dictionary.menuTitle}
              </h1>
              <p className="mt-4 max-w-xl text-lg text-ink/60">{dictionary.menuIntro}</p>
            </div>
            <label className="relative block w-full max-w-md">
              <span className="sr-only">{dictionary.search}</span>
              <input
                className="w-full rounded-full border border-ink/15 bg-white px-5 py-3.5 pr-12 outline-none transition focus:border-ember focus:ring-4 focus:ring-ember/10"
                placeholder={dictionary.search}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              <span className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 text-ink/35">⌕</span>
            </label>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
        <div className="flex gap-2 overflow-x-auto pb-4" aria-label="Menu categories">
          {categories.map((item) => (
            <button
              className={
                "shrink-0 rounded-full border px-4 py-2.5 text-sm font-bold transition " +
                (category === item.id
                  ? "border-ink bg-ink text-ivory"
                  : "border-ink/15 bg-white hover:border-ink/35")
              }
              key={item.id}
              onClick={() => setCategory(item.id)}
            >
              {item.name[locale]}
            </button>
          ))}
        </div>

        {visibleProducts.length ? (
          <div className="mt-7 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {visibleProducts.map((product) => (
              <ProductCard
                dictionary={dictionary}
                key={product.id}
                locale={locale}
                onSelect={setSelected}
                product={product}
              />
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-3xl border border-dashed border-ink/20 bg-white px-6 py-20 text-center">
            <h2 className="text-2xl font-bold">{dictionary.noResults}</h2>
            <button
              className="mt-5 rounded-full bg-ink px-5 py-3 text-sm font-bold text-ivory"
              onClick={() => {
                setCategory("all");
                setQuery("");
              }}
            >
              {dictionary.reset}
            </button>
          </div>
        )}
      </section>

      {selected ? (
        <ProductDialog
          dictionary={dictionary}
          locale={locale}
          onClose={() => setSelected(null)}
          product={selected}
        />
      ) : null}
    </>
  );
}

function ProductCard({
  product,
  locale,
  dictionary,
  onSelect,
}: {
  product: MenuProduct;
  locale: Locale;
  dictionary: Dictionary;
  onSelect: (product: MenuProduct) => void;
}) {
  return (
    <article className="group flex min-h-72 flex-col overflow-hidden rounded-3xl border border-ink/10 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl hover:shadow-ink/10">
      <button
        className={"relative min-h-32 overflow-hidden p-5 text-left " + toneClasses[product.tone]}
        onClick={() => onSelect(product)}
        aria-label={dictionary.add + " " + product.name[locale]}
      >
        <span className="absolute -right-8 -top-12 block h-32 w-32 rounded-full border-[24px] border-white/10" />
        <span className="absolute bottom-5 right-5 text-5xl font-black opacity-20">
          {product.name[locale].charAt(0)}
        </span>
        <div className="relative flex flex-wrap gap-2">
          {product.badges.map((badge) => (
            <span className="rounded-full bg-white/15 px-3 py-1 text-[0.65rem] font-bold" key={badge.en}>
              {badge[locale]}
            </span>
          ))}
        </div>
      </button>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-5">
          <h2 className="text-xl font-bold tracking-[-0.035em]">{product.name[locale]}</h2>
          <p className="shrink-0 font-bold text-ember">{formatMoney(product.priceCents, locale)}</p>
        </div>
        <p className="mt-3 line-clamp-3 text-sm leading-6 text-ink/55">
          {product.description[locale]}
        </p>
        <button
          className="mt-auto pt-6 text-left text-sm font-bold text-ember"
          onClick={() => onSelect(product)}
          disabled={!product.available}
        >
          {product.available ? dictionary.add + " →" : dictionary.soldOut}
        </button>
      </div>
    </article>
  );
}

function ProductDialog({
  product,
  locale,
  dictionary,
  onClose,
}: {
  product: MenuProduct;
  locale: Locale;
  dictionary: Dictionary;
  onClose: () => void;
}) {
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState("");
  const [sizeKey, setSizeKey] = useState(product.sizes[0]?.key);
  const [extraKeys, setExtraKeys] = useState<string[]>([]);
  const { addItem } = useCart();
  const selectedSize = product.sizes.find((option) => option.key === sizeKey);
  const selectedExtras = product.extras.filter((option) => extraKeys.includes(option.key));
  const configuredPrice = product.priceCents + (selectedSize?.priceDeltaCents ?? 0)
    + selectedExtras.reduce((sum, option) => sum + option.priceDeltaCents, 0);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 grid place-items-end bg-ink/60 p-0 sm:place-items-center sm:p-5">
      <button className="absolute inset-0" onClick={onClose} aria-label={dictionary.close} />
      <section
        className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-[2rem] bg-ivory shadow-2xl sm:rounded-[2rem]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-title"
      >
        <div className={"relative min-h-48 p-7 " + toneClasses[product.tone]}>
          <button
            className="absolute right-5 top-5 grid h-10 w-10 place-items-center rounded-full bg-white/15 text-xl"
            onClick={onClose}
            aria-label={dictionary.close}
          >
            ×
          </button>
          <div className="absolute bottom-6 right-7 text-8xl font-black opacity-15">
            {product.name[locale].charAt(0)}
          </div>
          <div className="relative mt-16 flex flex-wrap gap-2">
            {product.badges.map((badge) => (
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold" key={badge.en}>
                {badge[locale]}
              </span>
            ))}
          </div>
        </div>
        <div className="p-6 sm:p-8">
          <div className="flex items-start justify-between gap-5">
            <div>
              <h2 className="text-3xl font-bold tracking-[-0.05em]" id="product-title">
                {product.name[locale]}
              </h2>
              <p className="mt-3 leading-7 text-ink/60">{product.description[locale]}</p>
            </div>
            <p className="shrink-0 text-lg font-bold text-ember">
              {formatMoney(product.priceCents, locale)}
            </p>
          </div>

          {product.sizes.length ? <fieldset className="mt-7"><legend className="text-sm font-bold">{locale === "de" ? "Größe" : "Size"}</legend><div className="mt-3 grid gap-2 sm:grid-cols-2">{product.sizes.map((option) => <label className={`flex cursor-pointer items-center justify-between rounded-2xl border p-4 ${sizeKey === option.key ? "border-ember bg-ember/5" : "border-ink/10 bg-white"}`} key={option.key}><span className="flex items-center gap-3"><input checked={sizeKey === option.key} name="product-size" onChange={() => setSizeKey(option.key)} type="radio" /> <strong>{option.name[locale] || option.name.de}</strong></span><span className="text-sm text-ink/60">{option.priceDeltaCents ? `+${formatMoney(option.priceDeltaCents, locale)}` : formatMoney(0, locale)}</span></label>)}</div></fieldset> : null}

          {product.extras.length ? <fieldset className="mt-7"><legend className="text-sm font-bold">{locale === "de" ? "Extras" : "Extras"}</legend><div className="mt-3 grid gap-2 sm:grid-cols-2">{product.extras.map((option) => <label className={`flex cursor-pointer items-center justify-between rounded-2xl border p-4 ${extraKeys.includes(option.key) ? "border-ember bg-ember/5" : "border-ink/10 bg-white"}`} key={option.key}><span className="flex items-center gap-3"><input checked={extraKeys.includes(option.key)} onChange={(event) => setExtraKeys((keys) => event.target.checked ? [...keys, option.key] : keys.filter((key) => key !== option.key))} type="checkbox" /> <strong>{option.name[locale] || option.name.de}</strong></span><span className="text-sm text-ink/60">+{formatMoney(option.priceDeltaCents, locale)}</span></label>)}</div></fieldset> : null}

          <label className="mt-7 block text-sm font-bold">
            {dictionary.specialInstructions}
            <textarea
              className="mt-2 min-h-24 w-full resize-none rounded-2xl border border-ink/15 bg-white p-4 font-normal outline-none focus:border-ember focus:ring-4 focus:ring-ember/10"
              maxLength={250}
              onChange={(event) => setNote(event.target.value)}
              placeholder={dictionary.instructionsPlaceholder}
              value={note}
            />
          </label>

          <div className="mt-7 flex flex-col gap-4 border-t border-ink/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-ink/45">
                {dictionary.quantity}
              </p>
              <div className="inline-flex items-center rounded-full border border-ink/15 bg-white">
                <button className="h-11 w-11" onClick={() => setQuantity((value) => Math.max(1, value - 1))} aria-label={dictionary.decreaseQuantity}>−</button>
                <span className="min-w-9 text-center font-bold">{quantity}</span>
                <button className="h-11 w-11" onClick={() => setQuantity((value) => value + 1)} aria-label={dictionary.increaseQuantity}>+</button>
              </div>
            </div>
            <button
              className="rounded-full bg-ember px-7 py-4 text-sm font-bold text-white transition-transform hover:-translate-y-0.5"
              onClick={() => {
                addItem(product, quantity, note.trim(), sizeKey, extraKeys);
                onClose();
              }}
            >
              {dictionary.addToCart} · {formatMoney(configuredPrice * quantity, locale)}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
