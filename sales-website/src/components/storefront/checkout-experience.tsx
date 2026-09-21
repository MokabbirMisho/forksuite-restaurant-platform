"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

import { restaurant, type Locale } from "@/config/restaurant";
import { submitOrder, type OrderResult } from "@/data/orders";
import type { Dictionary } from "@/lib/i18n";
import { formatMoney, useCart } from "./cart-provider";

type CheckoutFields = {
  fullName: string;
  email: string;
  phone: string;
  street: string;
  houseNumber: string;
  postalCode: string;
  city: string;
};

const initialFields: CheckoutFields = {
  fullName: "",
  email: "",
  phone: "",
  street: "",
  houseNumber: "",
  postalCode: "",
  city: "",
};

export function CheckoutExperience({
  locale,
  dictionary,
}: {
  locale: Locale;
  dictionary: Dictionary;
}) {
  const { items, isHydrated, clearCart, restaurantSettings } = useCart();
  const [fulfilment, setFulfilment] = useState<"delivery" | "pickup">(restaurantSettings.ordering.delivery.enabled ? "delivery" : "pickup");
  const [timeMode, setTimeMode] = useState<"asap" | "scheduled">(restaurantSettings.ordering.allowAsap ? "asap" : "scheduled");
  const [scheduledTime, setScheduledTime] = useState("");
  const [fields, setFields] = useState(initialFields);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [orderResult, setOrderResult] = useState<OrderResult | null>(null);

  const itemsTotal = items.reduce(
    (sum, item) => sum + item.unitPriceCents * item.quantity,
    0,
  );
  const deliveryFee = fulfilment === "delivery" ? restaurantSettings.ordering.delivery.flatFeeCents : 0;
  const total = itemsTotal + deliveryFee;
  const menuHref = "/" + locale + "/menu";

  function updateField(field: keyof CheckoutFields, value: string) {
    setFields((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      const next = { ...current };
      delete next[field];
      return next;
    });
    setServerError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};

    for (const field of ["fullName", "email", "phone"] as const) {
      if (!fields[field].trim()) nextErrors[field] = dictionary.required;
    }
    if (fields.email && !/^\S+@\S+\.\S+$/.test(fields.email)) {
      nextErrors.email = dictionary.required;
    }

    if (fulfilment === "delivery") {
      for (const field of ["street", "houseNumber", "postalCode", "city"] as const) {
        if (!fields[field].trim()) nextErrors[field] = dictionary.required;
      }
      if (fields.postalCode && !/^\d{5}$/.test(fields.postalCode)) {
        nextErrors.postalCode = dictionary.postalCodeError;
      }
      if (itemsTotal < restaurantSettings.ordering.delivery.minimumOrderCents) {
        nextErrors.minimum = dictionary.minimum + ": " + formatMoney(restaurantSettings.ordering.delivery.minimumOrderCents, locale);
      }
    }

    if (timeMode === "scheduled" && !scheduledTime) {
      nextErrors.scheduledTime = dictionary.required;
    }
    if (!termsAccepted) nextErrors.terms = dictionary.required;

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setSubmitting(true);
    setServerError("");

    try {
      const result = await submitOrder({
        locale,
        customer: {
          fullName: fields.fullName.trim(),
          email: fields.email.trim(),
          phone: fields.phone.trim(),
        },
        fulfilment: {
          type: fulfilment,
          timing: timeMode,
          scheduledFor:
            timeMode === "scheduled" ? new Date(scheduledTime).toISOString() : undefined,
          address:
            fulfilment === "delivery"
              ? {
                  street: `${fields.street.trim()} ${fields.houseNumber.trim()}`,
                  postalCode: fields.postalCode.trim(),
                  city: fields.city.trim(),
                }
              : undefined,
        },
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          sizeKey: item.sizeKey,
          extraKeys: item.extraKeys ?? [],
          note: item.note || undefined,
        })),
        paymentMethod: "cash",
        termsAccepted: true,
      });

      setOrderResult(result);
      clearCart();
    } catch (error) {
      setServerError(error instanceof Error ? error.message : dictionary.orderFailed);
    } finally {
      setSubmitting(false);
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (!isHydrated) {
    return (
      <main className="mx-auto min-h-[60vh] max-w-7xl px-5 py-20 text-center sm:px-8">
        <p className="font-bold">{dictionary.loadingCart}</p>
      </main>
    );
  }

  if (orderResult) {
    return (
      <main className="mx-auto flex min-h-[70vh] max-w-2xl flex-col items-center justify-center px-5 py-20 text-center sm:px-8">
        <div className="grid h-20 w-20 place-items-center rounded-full bg-olive text-3xl text-white">✓</div>
        <p className="mt-7 text-xs font-bold uppercase tracking-[0.18em] text-olive">
          {restaurantSettings.name}
        </p>
        <h1 className="mt-3 text-4xl font-bold tracking-[-0.055em]">
          {dictionary.orderPlaced}
        </h1>
        <p className="mt-4 max-w-lg text-ink/60">{dictionary.orderPlacedText}</p>
        <dl className="mt-8 w-full rounded-3xl border border-ink/10 bg-white p-6 text-left shadow-lg shadow-ink/5">
          <SummaryLine label={dictionary.orderNumber} strong value={orderResult.orderNumber} />
          <SummaryLine label={dictionary.orderStatus} value={dictionary.accepted} />
          <SummaryLine
            label={dictionary.orderTotal}
            value={formatMoney(orderResult.pricing.totalCents, locale)}
          />
        </dl>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            className="rounded-full bg-ember px-6 py-3.5 text-sm font-bold text-white"
            href={`/${locale}/orders/${orderResult.orderNumber}#token=${encodeURIComponent(orderResult.trackingToken)}`}
          >
            {dictionary.trackOrder}
          </Link>
          <Link className="rounded-full bg-ink px-6 py-3.5 text-sm font-bold text-ivory" href={`/${locale}`}>
            {dictionary.backHome}
          </Link>
          <Link className="rounded-full border border-ink/15 bg-white px-6 py-3.5 text-sm font-bold" href={menuHref}>
            {dictionary.backToMenu}
          </Link>
        </div>
      </main>
    );
  }

  if (!items.length) {
    return (
      <main className="mx-auto flex min-h-[65vh] max-w-2xl flex-col items-center justify-center px-5 py-20 text-center sm:px-8">
        <div className="grid h-20 w-20 place-items-center rounded-3xl bg-sand/50 text-2xl">0</div>
        <h1 className="mt-6 text-3xl font-bold tracking-[-0.05em]">{dictionary.emptyCheckout}</h1>
        <Link className="mt-7 rounded-full bg-ember px-6 py-3.5 text-sm font-bold text-white" href={menuHref}>
          {dictionary.backToMenu}
        </Link>
      </main>
    );
  }

  return (
    <main className="bg-sand/25">
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
        <div className="mb-10">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-ember">{restaurantSettings.name}</p>
          <h1 className="mt-3 text-4xl font-bold tracking-[-0.055em] sm:text-5xl">{dictionary.checkoutTitle}</h1>
          <p className="mt-3 text-ink/55">{dictionary.checkoutIntro}</p>
        </div>

        {Object.keys(errors).length ? (
          <div className="mb-6 rounded-2xl border border-ember/25 bg-ember/10 px-5 py-4 text-sm font-semibold text-ember" role="alert">
            {dictionary.validationMessage}
          </div>
        ) : null}
        {serverError ? (
          <div className="mb-6 rounded-2xl border border-ember/25 bg-ember/10 px-5 py-4 text-sm font-semibold text-ember" role="alert">
            {serverError || dictionary.orderFailed}
          </div>
        ) : null}

        <form className="grid gap-7 lg:grid-cols-[1fr_24rem]" onSubmit={handleSubmit} noValidate>
          <div className="space-y-6">
            <CheckoutSection number="1" title={dictionary.orderType}>
              <div className="grid grid-cols-2 gap-3">
                {restaurantSettings.ordering.delivery.enabled ? <ChoiceButton
                  active={fulfilment === "delivery"}
                  detail={restaurant.nextDeliveryMinutes + " " + dictionary.minutes}
                  label={dictionary.delivery}
                  onClick={() => {
                    setFulfilment("delivery");
                    setServerError("");
                  }}
                /> : null}
                {restaurantSettings.ordering.pickup.enabled ? <ChoiceButton
                  active={fulfilment === "pickup"}
                  detail={restaurant.nextPickupMinutes + " " + dictionary.minutes}
                  label={dictionary.pickup}
                  onClick={() => {
                    setFulfilment("pickup");
                    setServerError("");
                  }}
                /> : null}
              </div>
            </CheckoutSection>

            {fulfilment === "delivery" ? (
              <CheckoutSection number="2" title={dictionary.deliveryAddress}>
                <div className="grid gap-4 sm:grid-cols-[1fr_9rem]">
                  <Field dictionary={dictionary} error={errors.street} label={dictionary.street} name="street" onChange={(value) => updateField("street", value)} value={fields.street} />
                  <Field dictionary={dictionary} error={errors.houseNumber} label={dictionary.houseNumber} name="houseNumber" onChange={(value) => updateField("houseNumber", value)} value={fields.houseNumber} />
                </div>
                <div className="mt-4 grid gap-4 sm:grid-cols-[10rem_1fr]">
                  <Field dictionary={dictionary} error={errors.postalCode} inputMode="numeric" label={dictionary.postalCode} maxLength={5} name="postalCode" onChange={(value) => updateField("postalCode", value)} value={fields.postalCode} />
                  <Field dictionary={dictionary} error={errors.city} label={dictionary.city} name="city" onChange={(value) => updateField("city", value)} value={fields.city} />
                </div>
                <p className="mt-4 rounded-xl bg-sand/35 px-4 py-3 text-xs leading-5 text-ink/55">{dictionary.addressCheckNotice}</p>
                {errors.minimum ? <p className="mt-3 text-sm font-semibold text-ember">{errors.minimum}</p> : null}
              </CheckoutSection>
            ) : null}

            <CheckoutSection number={fulfilment === "delivery" ? "3" : "2"} title={dictionary.fulfilmentTime}>
              <div className="grid gap-3 sm:grid-cols-2">
                {restaurantSettings.ordering.allowAsap ? <ChoiceButton active={timeMode === "asap"} detail={(fulfilment === "delivery" ? restaurant.nextDeliveryMinutes : restaurant.nextPickupMinutes) + " " + dictionary.minutes} label={dictionary.asap} onClick={() => setTimeMode("asap")} /> : null}
                {restaurantSettings.ordering.allowScheduled ? <ChoiceButton active={timeMode === "scheduled"} detail={dictionary.schedule} label={dictionary.schedule} onClick={() => setTimeMode("scheduled")} /> : null}
              </div>
              {timeMode === "scheduled" ? (
                <label className="mt-4 block text-sm font-bold">
                  {dictionary.scheduledTime}
                  <input className={inputClass(Boolean(errors.scheduledTime))} min={minimumScheduleValue()} onChange={(event) => setScheduledTime(event.target.value)} type="datetime-local" value={scheduledTime} />
                  {errors.scheduledTime ? <span className="mt-1 block text-xs text-ember">{errors.scheduledTime}</span> : null}
                </label>
              ) : null}
            </CheckoutSection>

            <CheckoutSection number={fulfilment === "delivery" ? "4" : "3"} title={dictionary.contactDetails}>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field dictionary={dictionary} error={errors.fullName} label={dictionary.fullName} name="fullName" onChange={(value) => updateField("fullName", value)} value={fields.fullName} />
                <Field dictionary={dictionary} error={errors.email} label={dictionary.email} name="email" onChange={(value) => updateField("email", value)} type="email" value={fields.email} />
              </div>
              <div className="mt-4">
                <Field dictionary={dictionary} error={errors.phone} label={dictionary.phone} name="phone" onChange={(value) => updateField("phone", value)} type="tel" value={fields.phone} />
              </div>
            </CheckoutSection>

            <CheckoutSection number={fulfilment === "delivery" ? "5" : "4"} title={dictionary.paymentMethod}>
              <div className="grid gap-3 sm:grid-cols-3">
                {(["cash", "card", "paypal"] as const).map((method) => (
                  <ChoiceButton
                    active={method === "cash"}
                    disabled={method !== "cash"}
                    key={method}
                    label={dictionary[method]}
                    onClick={() => undefined}
                  />
                ))}
              </div>
              <p className="mt-3 text-xs text-ink/45">{dictionary.cashOnlyNotice}</p>
            </CheckoutSection>
          </div>

          <aside className="h-fit rounded-3xl border border-ink/10 bg-white p-5 shadow-lg shadow-ink/5 lg:sticky lg:top-28">
            <h2 className="text-xl font-bold tracking-[-0.035em]">{dictionary.orderSummary}</h2>
            <div className="mt-5 space-y-4 border-y border-ink/10 py-5">
              {items.map((item) => (
                <div className="flex justify-between gap-5 text-sm" key={item.lineId}>
                  <div>
                    <p className="font-semibold">{item.quantity} × {item.name}</p>
                    {item.note ? <p className="mt-1 text-xs text-ink/45">{item.note}</p> : null}
                  </div>
                  <p className="shrink-0 font-semibold">{formatMoney(item.unitPriceCents * item.quantity, locale)}</p>
                </div>
              ))}
            </div>
            <dl className="mt-5 space-y-2 text-sm">
              <SummaryLine label={dictionary.items} value={formatMoney(itemsTotal, locale)} />
              {fulfilment === "delivery" ? <SummaryLine label={dictionary.deliveryFee} value={formatMoney(deliveryFee, locale)} /> : null}
              <SummaryLine label={dictionary.total} strong value={formatMoney(total, locale)} />
            </dl>

            <label className="mt-6 flex cursor-pointer items-start gap-3 rounded-xl bg-sand/30 p-4 text-xs leading-5">
              <input checked={termsAccepted} className="mt-1 h-4 w-4 accent-[#e85d32]" onChange={(event) => {
                setTermsAccepted(event.target.checked);
                setErrors((current) => {
                  const next = { ...current };
                  delete next.terms;
                  return next;
                });
              }} type="checkbox" />
              <span>{dictionary.termsText}</span>
            </label>
            {errors.terms ? <p className="mt-2 text-xs font-semibold text-ember">{errors.terms}</p> : null}
            <p className="mt-4 text-xs leading-5 text-ink/45">{dictionary.privacyText}</p>
            {!restaurantSettings.ordering.onlineOrderingEnabled ? <p className="mt-4 rounded-xl bg-ember/10 px-4 py-3 text-xs font-semibold text-ember">{dictionary.orderingUnavailable}</p> : null}
            <button className="mt-5 w-full rounded-full bg-ember px-5 py-4 text-sm font-bold text-white transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60" disabled={isSubmitting || !restaurantSettings.ordering.onlineOrderingEnabled} type="submit">
              {isSubmitting
                ? dictionary.placingOrder
                : dictionary.orderAndPay + " · " + formatMoney(total, locale)}
            </button>
            <Link className="mt-4 block text-center text-xs font-bold text-ink/55" href={menuHref}>
              ← {dictionary.continueShopping}
            </Link>
          </aside>
        </form>
      </div>
    </main>
  );
}

function CheckoutSection({ number, title, children }: { number: string; title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-3xl border border-ink/10 bg-white p-5 sm:p-7">
      <div className="mb-5 flex items-center gap-3">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-ink text-xs font-bold text-ivory">{number}</span>
        <h2 className="text-xl font-bold tracking-[-0.035em]">{title}</h2>
      </div>
      {children}
    </section>
  );
}

function ChoiceButton({ active, label, detail, onClick, disabled = false }: { active: boolean; label: string; detail?: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button className={"rounded-2xl border p-4 text-left transition disabled:cursor-not-allowed disabled:opacity-40 " + (active ? "border-ember bg-ember/5 ring-2 ring-ember/10" : "border-ink/10 hover:border-ink/30")} disabled={disabled} onClick={onClick} type="button">
      <span className="block font-bold">{label}</span>
      {detail ? <span className="mt-1 block text-xs text-ink/45">{detail}</span> : null}
    </button>
  );
}

function Field({ dictionary, error, label, name, value, onChange, type = "text", inputMode, maxLength }: { dictionary: Dictionary; error?: string; label: string; name: string; value: string; onChange: (value: string) => void; type?: string; inputMode?: "numeric"; maxLength?: number }) {
  return (
    <label className="block text-sm font-bold" htmlFor={name}>
      {label}
      <input aria-invalid={Boolean(error)} className={inputClass(Boolean(error))} id={name} inputMode={inputMode} maxLength={maxLength} name={name} onChange={(event) => onChange(event.target.value)} type={type} value={value} />
      {error ? <span className="mt-1 block text-xs font-semibold text-ember">{error || dictionary.required}</span> : null}
    </label>
  );
}

function SummaryLine({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={"flex justify-between " + (strong ? "border-t border-ink/10 pt-3 text-base font-bold" : "text-ink/60")}>
      <dt>{label}:</dt>
      <dd>{value}</dd>
    </div>
  );
}

function inputClass(error: boolean) {
  return "mt-2 w-full rounded-xl border bg-white px-4 py-3 font-normal outline-none transition focus:ring-4 " + (error ? "border-ember focus:border-ember focus:ring-ember/10" : "border-ink/15 focus:border-olive focus:ring-olive/10");
}

function minimumScheduleValue() {
  const date = new Date(Date.now() + 60 * 60 * 1000);
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60 * 1000).toISOString().slice(0, 16);
}
