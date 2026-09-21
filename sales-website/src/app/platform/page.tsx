import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-ivory text-ink">
      <header className="relative z-20 border-b border-ink/10">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
          <a className="flex items-center gap-3" href="#" aria-label="ForkSuite home">
            <span className="fork-mark" aria-hidden="true">
              <span className="fork-glyph" />
            </span>
            <span className="text-xl font-bold tracking-[-0.04em]">ForkSuite</span>
          </a>

          <nav
            className="hidden items-center gap-8 text-sm font-semibold md:flex"
            aria-label="Main navigation"
          >
            <a className="transition-colors hover:text-ember" href="#platform">
              Platform
            </a>
            <a className="transition-colors hover:text-ember" href="#foundation">
              Foundation
            </a>
            <a className="transition-colors hover:text-ember" href="#clients">
              For restaurants
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <div
              className="hidden rounded-full border border-ink/15 p-1 text-xs font-bold sm:flex"
              aria-label="Preview languages"
            >
              <span className="rounded-full bg-ink px-3 py-1.5 text-ivory">EN</span>
              <span className="px-3 py-1.5 text-ink/60">DE</span>
            </div>
            <Link
              className="rounded-full bg-ember px-4 py-2.5 text-sm font-bold text-white transition-transform hover:-translate-y-0.5"
              href="/de"
            >
              Restaurant demo
            </Link>
          </div>
        </div>
      </header>

      <section className="relative">
        <div className="hero-orb" aria-hidden="true" />
        <div className="mx-auto grid min-h-[720px] max-w-7xl items-center gap-14 px-5 py-20 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:py-24">
          <div className="relative z-10">
            <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-ember/25 bg-white/70 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-ember">
              <span className="h-2 w-2 rounded-full bg-ember" />
              Restaurant commerce, made yours
            </p>
            <h1 className="max-w-3xl text-5xl font-bold leading-[0.96] tracking-[-0.065em] sm:text-7xl lg:text-[5.4rem]">
              One experience.
              <span className="block text-ember">Every restaurant.</span>
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-8 text-ink/65 sm:text-xl">
              A reusable digital storefront, ordering flow, and owner workspace
              that adapts to each restaurant&apos;s identity.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                className="rounded-full bg-ink px-6 py-3.5 text-sm font-bold text-ivory transition-transform hover:-translate-y-0.5"
                href="/de"
              >
                Open restaurant demo
              </Link>
              <a
                className="rounded-full border border-ink/20 bg-white/60 px-6 py-3.5 text-sm font-bold transition-colors hover:border-ink/40"
                href="#foundation"
              >
                View design foundation
              </a>
            </div>
          </div>

          <div className="relative z-10 mx-auto w-full max-w-xl">
            <div className="rounded-[2rem] border border-ink/10 bg-ink p-4 shadow-2xl shadow-ink/20 sm:p-5">
              <div className="rounded-[1.4rem] bg-[#24211d] p-5 text-ivory sm:p-7">
                <div className="flex items-center justify-between border-b border-white/10 pb-5">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-sand/60">
                      Live operations
                    </p>
                    <p className="mt-1 text-xl font-bold">Today&apos;s orders</p>
                  </div>
                  <span className="rounded-full bg-olive/25 px-3 py-1.5 text-xs font-bold text-[#b9d3b2]">
                    Open
                  </span>
                </div>
                <div className="mt-5 grid grid-cols-3 gap-3">
                  <Metric label="Orders" value="28" />
                  <Metric label="Revenue" value="€742" />
                  <Metric label="Avg. order" value="€26.50" />
                </div>
                <div className="mt-5 space-y-3">
                  <OrderCard number="#1048" type="Delivery" total="€31.80" status="Preparing" />
                  <OrderCard number="#1049" type="Pickup" total="€24.50" status="Accepted" />
                  <OrderCard
                    number="#1050"
                    type="Delivery"
                    total="€42.10"
                    status="New order"
                    accent
                  />
                </div>
              </div>
            </div>
            <div className="absolute -bottom-7 -left-5 rounded-2xl border border-ink/10 bg-white px-5 py-4 shadow-xl shadow-ink/10 sm:-left-10">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-ink/45">
                Client theme
              </p>
              <div className="mt-2 flex items-center gap-2">
                <span className="h-5 w-5 rounded-full bg-ember" />
                <span className="h-5 w-5 rounded-full bg-olive" />
                <span className="h-5 w-5 rounded-full bg-sand" />
                <span className="ml-1 text-sm font-bold">Fully adaptable</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-ink/10 bg-white/50" id="platform">
        <div className="mx-auto grid max-w-7xl gap-px px-5 py-6 sm:grid-cols-3 sm:px-8">
          <Promise
            number="01"
            title="Customer storefront"
            text="Menus, cart, delivery, pickup, checkout, and live order tracking."
          />
          <Promise
            number="02"
            title="Restaurant workspace"
            text="Orders, products, customers, content, delivery settings, and reports."
          />
          <Promise
            number="03"
            title="Reusable foundation"
            text="One maintainable product, adapted through configuration for every client."
          />
        </div>
      </section>

      <section className="bg-ink text-ivory" id="foundation">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
          <div className="grid gap-12 lg:grid-cols-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-ember">
                Brand foundation
              </p>
              <h2 className="mt-5 max-w-xl text-4xl font-bold tracking-[-0.05em] sm:text-5xl">
                Warm enough for hospitality. Structured enough for software.
              </h2>
            </div>
            <p className="max-w-xl self-end text-lg leading-8 text-ivory/60">
              ForkSuite uses a calm, confident visual system. Every token can be
              replaced with a restaurant&apos;s identity without rebuilding the product.
            </p>
          </div>
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <Swatch name="Ember" hex="#E85D32" className="bg-ember text-white" />
            <Swatch
              name="Restaurant Ink"
              hex="#171512"
              className="border border-white/15 bg-ink text-ivory"
            />
            <Swatch name="Warm Ivory" hex="#F7F3EA" className="bg-ivory text-ink" />
            <Swatch name="Olive" hex="#64735A" className="bg-olive text-white" />
            <Swatch name="Soft Sand" hex="#D8CCBA" className="bg-sand text-ink" />
          </div>
        </div>
      </section>

      <section className="bg-sand/35" id="clients">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-20 sm:px-8 lg:flex-row lg:items-end lg:justify-between lg:py-24">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-ember">
              Built to become theirs
            </p>
            <h2 className="mt-4 max-w-2xl text-4xl font-bold tracking-[-0.05em] sm:text-5xl">
              ForkSuite underneath. Their restaurant out front.
            </h2>
          </div>
          <p className="max-w-md text-lg leading-8 text-ink/60">
            Name, logo, language, menu, colors, delivery area, payments, and
            domain are configured independently for each restaurant.
          </p>
        </div>
      </section>

      <footer className="border-t border-ink/10 bg-ivory">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div className="flex items-center gap-3">
            <span className="fork-mark fork-mark-small" aria-hidden="true">
              <span className="fork-glyph" />
            </span>
            <span className="font-bold tracking-[-0.03em]">ForkSuite</span>
          </div>
          <p className="text-sm text-ink/50">Restaurant commerce, made yours.</p>
        </div>
      </footer>
    </main>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-white/[0.06] p-3">
      <p className="text-[0.65rem] font-semibold text-ivory/45">{label}</p>
      <p className="mt-1 text-base font-bold sm:text-lg">{value}</p>
    </div>
  );
}

function OrderCard({
  number,
  type,
  total,
  status,
  accent = false,
}: {
  number: string;
  type: string;
  total: string;
  status: string;
  accent?: boolean;
}) {
  return (
    <div
      className={
        "flex items-center justify-between rounded-xl border p-4 " +
        (accent ? "border-ember/50 bg-ember/10" : "border-white/10 bg-white/[0.03]")
      }
    >
      <div>
        <p className="font-bold">{number}</p>
        <p className="mt-1 text-xs text-ivory/45">
          {type} · {total}
        </p>
      </div>
      <span
        className={
          "rounded-full px-3 py-1.5 text-[0.68rem] font-bold " +
          (accent ? "bg-ember text-white" : "bg-white/10 text-ivory/70")
        }
      >
        {status}
      </span>
    </div>
  );
}

function Promise({ number, title, text }: { number: string; title: string; text: string }) {
  return (
    <article className="border-b border-ink/10 py-7 last:border-0 sm:border-b-0 sm:border-r sm:px-7 sm:first:pl-0 sm:last:border-r-0 sm:last:pr-0">
      <p className="text-xs font-bold text-ember">{number}</p>
      <h2 className="mt-3 text-xl font-bold tracking-[-0.03em]">{title}</h2>
      <p className="mt-2 max-w-sm text-sm leading-6 text-ink/55">{text}</p>
    </article>
  );
}

function Swatch({
  name,
  hex,
  className,
}: {
  name: string;
  hex: string;
  className: string;
}) {
  return (
    <div className={"flex min-h-40 flex-col justify-end rounded-2xl p-5 " + className}>
      <p className="font-bold">{name}</p>
      <p className="mt-1 text-xs opacity-60">{hex}</p>
    </div>
  );
}
