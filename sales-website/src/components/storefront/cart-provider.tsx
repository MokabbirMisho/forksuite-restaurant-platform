"use client";

import Link from "next/link";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { restaurant, type Locale, type MenuProduct } from "@/config/restaurant";
import type { Dictionary } from "@/lib/i18n";
import type { PublicRestaurantSettings } from "@/data/restaurant-settings";

type CartItem = {
  lineId: string;
  productId: string;
  name: string;
  unitPriceCents: number;
  quantity: number;
  note: string;
  sizeKey?: string;
  extraKeys: string[];
  optionSummary: string[];
};

type CartContextValue = {
  items: CartItem[];
  itemCount: number;
  isHydrated: boolean;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (product: MenuProduct, quantity: number, note: string, sizeKey?: string, extraKeys?: string[]) => void;
  changeQuantity: (lineId: string, quantity: number) => void;
  removeItem: (lineId: string) => void;
  clearCart: () => void;
  restaurantSettings: PublicRestaurantSettings;
};

const CartContext = createContext<CartContextValue | null>(null);
const storageKey = "forksuite-demo-cart";
const cartLifetimeMs = 24 * 60 * 60 * 1000;

export function CartProvider({
  children,
  locale,
  dictionary,
  restaurantSettings,
}: {
  children: ReactNode;
  locale: Locale;
  dictionary: Dictionary;
  restaurantSettings: PublicRestaurantSettings;
}) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isCartOpen, setCartOpen] = useState(false);
  const [isHydrated, setHydrated] = useState(false);
  const hydrated = useRef(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      try {
        const stored = JSON.parse(localStorage.getItem(storageKey) ?? "null") as
          | { updatedAt: number; items: CartItem[] }
          | null;

        if (stored && Date.now() - stored.updatedAt < cartLifetimeMs) {
          setItems(stored.items);
        } else {
          localStorage.removeItem(storageKey);
        }
      } catch {
        localStorage.removeItem(storageKey);
      } finally {
        hydrated.current = true;
        setHydrated(true);
      }
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!hydrated.current) return;
    localStorage.setItem(storageKey, JSON.stringify({ updatedAt: Date.now(), items }));
  }, [items]);

  useEffect(() => {
    document.body.style.overflow = isCartOpen ? "hidden" : "";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setCartOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isCartOpen]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
      isHydrated,
      isCartOpen,
      openCart: () => setCartOpen(true),
      closeCart: () => setCartOpen(false),
      addItem: (product, quantity, note, sizeKey, extraKeys = []) => {
        const size = product.sizes.find((option) => option.key === sizeKey);
        const extras = extraKeys.flatMap((key) => {
          const option = product.extras.find((item) => item.key === key);
          return option ? [option] : [];
        });
        setItems((current) => [
          ...current,
          {
            lineId: product.id + "-" + Date.now(),
            productId: product.id,
            name: product.name[locale],
            unitPriceCents: product.priceCents + (size?.priceDeltaCents ?? 0) + extras.reduce((sum, option) => sum + option.priceDeltaCents, 0),
            quantity,
            note,
            sizeKey,
            extraKeys,
            optionSummary: [size, ...extras].flatMap((option) => option ? [option.name[locale] || option.name.de] : []),
          },
        ]);
        setCartOpen(true);
      },
      changeQuantity: (lineId, quantity) => {
        if (quantity < 1) {
          setItems((current) => current.filter((item) => item.lineId !== lineId));
          return;
        }
        setItems((current) =>
          current.map((item) => (item.lineId === lineId ? { ...item, quantity } : item)),
        );
      },
      removeItem: (lineId) => {
        setItems((current) => current.filter((item) => item.lineId !== lineId));
      },
      clearCart: () => setItems([]),
      restaurantSettings,
    }),
    [isCartOpen, isHydrated, items, locale, restaurantSettings],
  );

  return (
    <CartContext.Provider value={value}>
      {children}
      <CartDrawer locale={locale} dictionary={dictionary} />
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}

function CartDrawer({ locale, dictionary }: { locale: Locale; dictionary: Dictionary }) {
  const { items, isCartOpen, closeCart, changeQuantity, removeItem, restaurantSettings } = useCart();
  const [fulfilment, setFulfilment] = useState<"delivery" | "pickup">(restaurantSettings.ordering.delivery.enabled ? "delivery" : "pickup");
  const itemsTotal = items.reduce(
    (sum, item) => sum + item.unitPriceCents * item.quantity,
    0,
  );
  const deliveryFee = fulfilment === "delivery" && items.length ? restaurantSettings.ordering.delivery.flatFeeCents : 0;
  const total = itemsTotal + deliveryFee;

  return (
    <div
      className={
        "fixed inset-0 z-50 transition " +
        (isCartOpen ? "pointer-events-auto visible" : "pointer-events-none invisible")
      }
      aria-hidden={!isCartOpen}
    >
      <button
        className={
          "absolute inset-0 bg-ink/55 transition-opacity " +
          (isCartOpen ? "opacity-100" : "opacity-0")
        }
        onClick={closeCart}
        aria-label={dictionary.close}
        tabIndex={isCartOpen ? 0 : -1}
      />
      <aside
        className={
          "absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-ivory shadow-2xl transition-transform duration-300 " +
          (isCartOpen ? "translate-x-0" : "translate-x-full")
        }
        role="dialog"
        aria-modal="true"
        aria-label={dictionary.cart}
      >
        <div className="flex items-center justify-between border-b border-ink/10 px-5 py-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-ember">
              {restaurantSettings.name}
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-[-0.04em]">{dictionary.cart}</h2>
          </div>
          <button
            className="grid h-10 w-10 place-items-center rounded-full border border-ink/15 text-xl hover:bg-white"
            onClick={closeCart}
            aria-label={dictionary.close}
          >
            ×
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <div className="grid h-16 w-16 place-items-center rounded-2xl bg-sand/45 text-2xl">0</div>
            <p className="mt-5 text-lg font-bold">{dictionary.emptyCart}</p>
            <button className="mt-6 rounded-full bg-ink px-5 py-3 text-sm font-bold text-ivory" onClick={closeCart}>
              {dictionary.continueShopping}
            </button>
          </div>
        ) : (
          <>
            <div className="border-b border-ink/10 p-5">
              <div className="grid grid-cols-2 rounded-xl bg-sand/35 p-1">
                {(["delivery", "pickup"] as const).filter((option) => restaurantSettings.ordering[option].enabled).map((option) => (
                  <button
                    className={
                      "rounded-lg px-3 py-2.5 text-sm font-bold transition " +
                      (fulfilment === option ? "bg-white shadow-sm" : "text-ink/55")
                    }
                    key={option}
                    onClick={() => setFulfilment(option)}
                  >
                    {dictionary[option]}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              {items.map((item) => (
                <article className="rounded-2xl border border-ink/10 bg-white p-4" key={item.lineId}>
                  <div className="flex justify-between gap-4">
                    <div>
                      <h3 className="font-bold">{item.name}</h3>
                      {item.optionSummary?.length ? <p className="mt-1 text-xs text-ink/55">{item.optionSummary.join(" · ")}</p> : null}
                      {item.note ? <p className="mt-1 text-xs text-ink/50">{item.note}</p> : null}
                    </div>
                    <p className="font-bold">{formatMoney(item.unitPriceCents * item.quantity, locale)}</p>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center rounded-full border border-ink/15">
                      <button className="h-9 w-9" onClick={() => changeQuantity(item.lineId, item.quantity - 1)} aria-label={dictionary.decreaseQuantity}>−</button>
                      <span className="min-w-7 text-center text-sm font-bold">{item.quantity}</span>
                      <button className="h-9 w-9" onClick={() => changeQuantity(item.lineId, item.quantity + 1)} aria-label={dictionary.increaseQuantity}>+</button>
                    </div>
                    <button className="text-xs font-bold text-ember" onClick={() => removeItem(item.lineId)}>
                      {dictionary.remove}
                    </button>
                  </div>
                </article>
              ))}
            </div>

            <div className="border-t border-ink/10 bg-white p-5">
              {fulfilment === "delivery" && itemsTotal < restaurantSettings.ordering.delivery.minimumOrderCents ? (
                <p className="mb-4 rounded-xl bg-ember/10 px-4 py-3 text-xs font-semibold text-ember">
                  {dictionary.minimum}: {formatMoney(restaurantSettings.ordering.delivery.minimumOrderCents, locale)}
                </p>
              ) : null}
              <dl className="space-y-2 text-sm">
                <SummaryLine label={dictionary.items} value={formatMoney(itemsTotal, locale)} />
                {fulfilment === "delivery" ? (
                  <SummaryLine label={dictionary.deliveryFee} value={formatMoney(deliveryFee, locale)} />
                ) : null}
                <SummaryLine label={dictionary.total} value={formatMoney(total, locale)} strong />
              </dl>
              {!restaurantSettings.ordering.onlineOrderingEnabled ? <p className="mb-4 rounded-xl bg-ember/10 px-4 py-3 text-xs font-semibold text-ember">{dictionary.orderingUnavailable}</p> : null}
              <Link
                aria-disabled={!restaurantSettings.ordering.onlineOrderingEnabled}
                className={"mt-5 block w-full rounded-full bg-ink px-5 py-3.5 text-center text-sm font-bold text-white transition-transform hover:-translate-y-0.5 " + (!restaurantSettings.ordering.onlineOrderingEnabled ? "pointer-events-none opacity-45" : "")}
                href={"/" + locale + "/checkout"}
                onClick={closeCart}
              >
                {dictionary.checkout}
              </Link>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

function SummaryLine({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={"flex justify-between " + (strong ? "border-t border-ink/10 pt-3 text-base font-bold" : "text-ink/65")}>
      <dt>{label}:</dt>
      <dd>{value}</dd>
    </div>
  );
}

export function formatMoney(cents: number, locale: Locale) {
  return new Intl.NumberFormat(locale === "de" ? "de-DE" : "en-DE", {
    style: "currency",
    currency: restaurant.currency,
  }).format(cents / 100);
}
