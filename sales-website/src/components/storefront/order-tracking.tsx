"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import type { Locale } from "@/config/restaurant";
import {
  fetchOrderTracking,
  type TrackingResult,
  type TrackingStatus,
} from "@/data/tracking";
import type { Dictionary } from "@/lib/i18n";

export function OrderTracking({
  orderNumber,
  locale,
  dictionary,
}: {
  orderNumber: string;
  locale: Locale;
  dictionary: Dictionary;
}) {
  const [result, setResult] = useState<TrackingResult | null>(null);
  const [isLoading, setLoading] = useState(true);
  const [hasError, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const token = new URLSearchParams(window.location.hash.slice(1)).get("token");
    let ignore = false;
    const trackingRequest = token
      ? fetchOrderTracking(orderNumber, token)
      : Promise.reject(new Error("TRACKING_NOT_FOUND"));

    trackingRequest
      .then((tracking) => {
        if (!ignore) setResult(tracking);
      })
      .catch(() => {
        if (!ignore) setError(true);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [attempt, orderNumber]);

  if (isLoading) {
    return (
      <main className="mx-auto flex min-h-[65vh] max-w-3xl items-center justify-center px-5 py-20 text-center sm:px-8">
        <div>
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-ink/10 border-t-ember" />
          <p className="mt-5 font-bold">{dictionary.trackingLoading}</p>
        </div>
      </main>
    );
  }

  if (hasError || !result) {
    return (
      <main className="mx-auto flex min-h-[65vh] max-w-2xl flex-col items-center justify-center px-5 py-20 text-center sm:px-8">
        <div className="grid h-16 w-16 place-items-center rounded-full bg-ember/10 text-2xl text-ember">!</div>
        <h1 className="mt-6 text-3xl font-bold tracking-[-0.05em]">{dictionary.trackingTitle}</h1>
        <p className="mt-3 text-ink/60">{dictionary.trackingInvalid}</p>
        <div className="mt-7 flex gap-3">
          <button
            className="rounded-full bg-ink px-6 py-3 text-sm font-bold text-ivory"
            onClick={() => {
              setLoading(true);
              setError(false);
              setAttempt((value) => value + 1);
            }}
          >
            {dictionary.tryAgain}
          </button>
          <Link className="rounded-full border border-ink/15 bg-white px-6 py-3 text-sm font-bold" href={`/${locale}`}>
            {dictionary.backHome}
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="bg-sand/25">
      <div className="mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-16">
        <div className="rounded-[2rem] bg-ink px-6 py-9 text-ivory sm:px-10">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-ember">
            {dictionary.orderNumber}: {result.orderNumber}
          </p>
          <h1 className="mt-4 text-4xl font-bold tracking-[-0.055em] sm:text-5xl">
            {dictionary.trackingTitle}
          </h1>
          <p className="mt-3 text-ivory/60">{dictionary.trackingIntro}</p>
          <div className="mt-7 inline-flex rounded-full bg-olive px-5 py-2.5 text-sm font-bold text-white">
            {statusLabel(dictionary, result.status)}
          </div>
        </div>

        <div className="mt-7 grid gap-7 lg:grid-cols-[1fr_22rem]">
          <section className="rounded-3xl border border-ink/10 bg-white p-6 sm:p-8">
            <h2 className="text-2xl font-bold tracking-[-0.04em]">{dictionary.statusHistory}</h2>
            <ol className="mt-7 space-y-0">
              {result.statusHistory.map((entry, index) => (
                <li className="relative grid grid-cols-[2rem_1fr] gap-4 pb-7 last:pb-0" key={`${entry.status}-${entry.at}`}>
                  {index < result.statusHistory.length - 1 ? (
                    <span className="absolute left-[0.95rem] top-7 h-[calc(100%-1rem)] w-px bg-olive/25" />
                  ) : null}
                  <span className="relative z-10 mt-0.5 grid h-8 w-8 place-items-center rounded-full bg-olive text-sm text-white">✓</span>
                  <div>
                    <p className="font-bold">{statusLabel(dictionary, entry.status)}</p>
                    <p className="mt-1 text-sm text-ink/45">{formatDate(entry.at, locale)}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <aside className="h-fit rounded-3xl border border-ink/10 bg-white p-6 shadow-lg shadow-ink/5">
            <h2 className="text-xl font-bold tracking-[-0.035em]">{dictionary.orderDetails}</h2>
            <dl className="mt-5 space-y-3 border-b border-ink/10 pb-5 text-sm">
              <Detail label={dictionary.placedAt} value={formatDate(result.createdAt, locale)} />
              <Detail label={dictionary.fulfilmentType} value={dictionary[result.fulfilment.type]} />
            </dl>
            <div className="space-y-4 border-b border-ink/10 py-5">
              {result.items.map((item, index) => (
                <div className="flex justify-between gap-4 text-sm" key={`${item.name}-${index}`}>
                  <span>{item.quantity} × {item.name}</span>
                  <span className="font-semibold">{formatMoney(item.lineTotalCents, locale)}</span>
                </div>
              ))}
            </div>
            <dl className="mt-5 space-y-2 text-sm">
              <Detail label={dictionary.items} value={formatMoney(result.pricing.itemsSubtotalCents, locale)} />
              {result.pricing.deliveryFeeCents ? (
                <Detail label={dictionary.deliveryFee} value={formatMoney(result.pricing.deliveryFeeCents, locale)} />
              ) : null}
              <Detail label={dictionary.total} strong value={formatMoney(result.pricing.totalCents, locale)} />
            </dl>
          </aside>
        </div>
      </div>
    </main>
  );
}

function statusLabel(dictionary: Dictionary, status: TrackingStatus) {
  return dictionary.trackingStatuses[status];
}

function Detail({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={`flex justify-between gap-5 ${strong ? "border-t border-ink/10 pt-3 text-base font-bold" : "text-ink/60"}`}>
      <dt>{label}:</dt>
      <dd className="text-right text-ink">{value}</dd>
    </div>
  );
}

function formatMoney(cents: number, locale: Locale) {
  return new Intl.NumberFormat(locale === "de" ? "de-DE" : "en-DE", {
    style: "currency",
    currency: "EUR",
  }).format(cents / 100);
}

function formatDate(value: string, locale: Locale) {
  return new Intl.DateTimeFormat(locale === "de" ? "de-DE" : "en-DE", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}
