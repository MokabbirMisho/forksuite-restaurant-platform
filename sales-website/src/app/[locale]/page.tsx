import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { restaurant } from "@/config/restaurant";
import { getMenuData } from "@/data/menu";
import { getSliderData } from "@/data/slider";
import { HomepageSlider } from "@/components/storefront/homepage-slider";
import { getAboutData, type PublicAboutContent } from "@/data/about";
import { getOrderSectionData, type PublicOrderSection } from "@/data/order-section";
import { getGalleryData, type PublicGalleryContent } from "@/data/gallery";
import { getTestimonialsData, type PublicTestimonialsContent } from "@/data/testimonials";
import { getContactData, type PublicContactSettings } from "@/data/contact";
import { getDictionary, isLocale, type Dictionary } from "@/lib/i18n";

const toneClasses = {
  ember: "bg-ember text-white",
  olive: "bg-olive text-white",
  sand: "bg-sand text-ink",
  ink: "bg-ink text-ivory",
} as const;

export default async function RestaurantHome({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: localeParam } = await params;
  if (!isLocale(localeParam)) notFound();
  await connection();
  const [{ products }, slider, about, orderSection, gallery, testimonials, contact] = await Promise.all([
    getMenuData(),
    getSliderData(),
    getAboutData(),
    getOrderSectionData(),
    getGalleryData(),
    getTestimonialsData(),
    getContactData(),
  ]);
  const dictionary = getDictionary(localeParam);
  const menuHref = "/" + localeParam + "/menu";

  return (
    <main>
      {slider.isEnabled && slider.slides.length ? <HomepageSlider locale={localeParam} slides={slider.slides} /> : <section className="relative overflow-hidden border-b border-ink/10">
        <div className="restaurant-hero-shape" aria-hidden="true" />
        <div className="mx-auto grid min-h-[680px] max-w-7xl items-center gap-14 px-5 py-16 sm:px-8 lg:grid-cols-[1fr_0.82fr] lg:py-24">
          <div className="relative z-10">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-ember">
              {dictionary.heroEyebrow}
            </p>
            <h1 className="mt-5 max-w-3xl text-6xl font-bold leading-[0.94] tracking-[-0.07em] sm:text-7xl lg:text-[5.7rem]">
              {dictionary.heroTitle}
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-8 text-ink/60 sm:text-xl">
              {dictionary.heroText}
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link className="rounded-full bg-ember px-7 py-4 text-sm font-bold text-white" href={menuHref}>
                {dictionary.orderNow}
              </Link>
              <Link className="rounded-full border border-ink/20 bg-white/60 px-7 py-4 text-sm font-bold" href={menuHref}>
                {dictionary.viewMenu}
              </Link>
            </div>
          </div>

          <div className="relative z-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            <ServiceCard
              eyebrow={dictionary.pickup}
              minutes={restaurant.nextPickupMinutes}
              unit={dictionary.minutes}
              tone="dark"
            />
            <ServiceCard
              eyebrow={dictionary.delivery}
              minutes={restaurant.nextDeliveryMinutes}
              unit={dictionary.minutes}
              tone="accent"
            />
          </div>
        </div>
      </section>}

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-ember">{dictionary.menuHighlights}</p>
            <h2 className="mt-4 text-4xl font-bold tracking-[-0.055em] sm:text-5xl">
              {dictionary.featuredTitle}
            </h2>
            <p className="mt-3 text-ink/55">{dictionary.featuredText}</p>
          </div>
          <Link className="text-sm font-bold text-ember" href={menuHref}>
            {dictionary.viewMenu} →
          </Link>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {products.slice(0, 3).map((product) => (
            <Link
              className="group overflow-hidden rounded-3xl border border-ink/10 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl hover:shadow-ink/10"
              href={menuHref}
              key={product.id}
            >
              <div className={"relative min-h-44 overflow-hidden p-6 " + toneClasses[product.tone]}>
                <span className="absolute -right-12 -top-16 h-44 w-44 rounded-full border-[30px] border-white/10" />
                <span className="absolute bottom-5 right-6 text-7xl font-black opacity-15">
                  {product.name[localeParam].charAt(0)}
                </span>
                {product.badges[0] ? (
                  <span className="relative rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold">
                    {product.badges[0][localeParam]}
                  </span>
                ) : null}
              </div>
              <div className="p-6">
                <div className="flex items-start justify-between gap-4">
                  <h3 className="text-xl font-bold tracking-[-0.035em]">{product.name[localeParam]}</h3>
                  <p className="shrink-0 font-bold text-ember">
                    {formatMoney(product.priceCents, localeParam)}
                  </p>
                </div>
                <p className="mt-3 text-sm leading-6 text-ink/55">{product.description[localeParam]}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {about.isVisible ? <AboutSection content={about} locale={localeParam} /> : null}

      {gallery.isVisible && gallery.images.length ? <GallerySection content={gallery} locale={localeParam} /> : null}

      {testimonials.isVisible && testimonials.testimonials.length ? <TestimonialsSection content={testimonials} locale={localeParam} /> : null}

      {orderSection.isVisible ? <OrderSection content={orderSection} locale={localeParam} menuHref={menuHref} /> : null}

      {contact.content.isVisible ? <ContactSection dictionary={dictionary} locale={localeParam} settings={contact} /> : null}
    </main>
  );
}

function ContactSection({ settings, locale, dictionary }: { settings: PublicContactSettings; locale: "de" | "en"; dictionary: Dictionary }) {
  const local = (value: { de: string; en: string }) => value[locale] || value.de;
  const { contact, location, content } = settings;
  const address = `${contact.street}, ${contact.postalCode} ${contact.city}`;
  const mapQuery = location.latitude === null ? address : `${location.latitude},${location.longitude}`;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;
  const embedUrl = location.latitude === null ? "" : `https://www.google.com/maps?q=${location.latitude},${location.longitude}&z=${content.mapZoom}&output=embed`;

  return <section className="storefront-contact" id="contact">
    <div className="storefront-contact-inner">
      <div className="storefront-contact-copy"><p>{local(content.eyebrow)}</p><h2>{local(content.heading)}</h2><span>{local(content.description)}</span><address><strong>{settings.restaurantName}</strong><span>{address}</span>{contact.email ? <a href={`mailto:${contact.email}`}>{contact.email}</a> : null}{contact.phone ? <a href={`tel:${contact.phone}`}>{contact.phone}</a> : null}</address></div>
      <div className="storefront-contact-hours"><h3>{dictionary.openingHours}</h3>{settings.openingHours.map((item) => <p key={item.day}><span>{dictionary.weekdays[item.day]}</span><strong>{item.isClosed ? dictionary.closed : `${item.opensAt}–${item.closesAt}`}</strong></p>)}</div>
      {content.showMap ? <div className="storefront-contact-map">{embedUrl ? <iframe allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade" src={embedUrl} title={dictionary.mapTitle} /> : <div>{address}</div>}<a href={mapsUrl} rel="noreferrer" target="_blank">{dictionary.openInMaps} ↗</a></div> : null}
    </div>
  </section>;
}

function TestimonialsSection({ content, locale }: { content: PublicTestimonialsContent; locale: "de" | "en" }) {
  const local = (value: { de: string; en: string }) => value[locale] || value.de;
  return <section className="storefront-testimonials">
    <div className="storefront-testimonials-inner">
      <header><p>{local(content.eyebrow)}</p><h2>{local(content.heading)}</h2><span>{local(content.description)}</span></header>
      <div className="storefront-testimonials-grid">{content.testimonials.map((item) => <article key={item.key}>
        <div aria-label={`${item.rating} out of 5 stars`} className="storefront-testimonial-stars"><b>{"★".repeat(item.rating)}</b><span>{"★".repeat(5 - item.rating)}</span></div>
        <blockquote>“{local(item.quote)}”</blockquote>
        <footer>{item.avatarUrl ? <span aria-label={item.customerName} role="img" style={{ backgroundImage: `url(${item.avatarUrl})` }} /> : <span aria-hidden="true">{item.customerName.charAt(0)}</span>}<div><strong>{item.customerName}</strong>{local(item.customerDetail) ? <small>{local(item.customerDetail)}</small> : null}</div></footer>
      </article>)}</div>
    </div>
  </section>;
}

function GallerySection({ content, locale }: { content: PublicGalleryContent; locale: "de" | "en" }) {
  const local = (value: { de: string; en: string }) => value[locale] || value.de;
  return (
    <section className="storefront-gallery" id="gallery">
      <div className="storefront-gallery-inner">
        <header>
          <p>{local(content.eyebrow)}</p>
          <h2>{local(content.heading)}</h2>
          {local(content.description) ? <span>{local(content.description)}</span> : null}
        </header>
        <div className="storefront-gallery-grid">
          {content.images.map((galleryImage, index) => (
            <figure className={index === 0 ? "storefront-gallery-featured" : ""} key={galleryImage.key}>
              <div aria-label={local(galleryImage.alt)} role="img" style={{ backgroundImage: `url(${galleryImage.imageUrl})` }} />
              {local(galleryImage.caption) ? <figcaption>{local(galleryImage.caption)}</figcaption> : null}
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

function OrderSection({
  content,
  locale,
  menuHref,
}: {
  content: PublicOrderSection;
  locale: "de" | "en";
  menuHref: string;
}) {
  const local = (value: { de: string; en: string }) => value[locale] || value.de;
  const hasImage = Boolean(content.backgroundImageUrl);
  const foreground = hasImage || isDarkColor(content.backgroundColor) ? "#ffffff" : "#171512";
  const delivery = content.operations.delivery;

  return (
    <section
      className={`storefront-order-section${hasImage ? " has-image" : ""}`}
      style={{
        backgroundColor: content.backgroundColor,
        backgroundImage: hasImage ? `linear-gradient(90deg, rgba(16, 14, 12, 0.82), rgba(16, 14, 12, 0.38)), url(${content.backgroundImageUrl})` : undefined,
        color: foreground,
      }}
    >
      <div className="storefront-order-inner">
        <div className="storefront-order-copy">
          <p>{locale === "de" ? "Online bestellen" : "Order online"}</p>
          <h2>{local(content.heading)}</h2>
          <span>{local(content.supportingText)}</span>
        </div>

        <div className="storefront-order-services">
          {delivery.enabled ? (
            <article>
              <strong>{local(content.deliveryLabel)}</strong>
              <span>{delivery.radiusKm} km</span>
              <small>
                {formatMoney(delivery.flatFeeCents, locale)}
                {delivery.minimumOrderCents > 0
                  ? ` · ${locale === "de" ? "Mind." : "Min."} ${formatMoney(delivery.minimumOrderCents, locale)}`
                  : ""}
              </small>
            </article>
          ) : null}
          {content.operations.pickup.enabled ? (
            <article>
              <strong>{local(content.pickupLabel)}</strong>
              <span>{locale === "de" ? "Im Restaurant" : "At the restaurant"}</span>
              <small>{locale === "de" ? "Keine Servicegebühr" : "No service fee"}</small>
            </article>
          ) : null}
        </div>

        <Link className="storefront-order-button" href={menuHref}>
          {local(content.buttonLabel)} <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  );
}

function isDarkColor(color: string) {
  const red = Number.parseInt(color.slice(1, 3), 16);
  const green = Number.parseInt(color.slice(3, 5), 16);
  const blue = Number.parseInt(color.slice(5, 7), 16);
  return (red * 299 + green * 587 + blue * 114) / 1000 < 145;
}

function AboutSection({ content, locale }: { content: PublicAboutContent; locale: "de" | "en" }) {
  const local = (value: { de: string; en: string }) => value[locale] || value.de;
  return (
    <section className={`storefront-about storefront-about-${content.layout}`} id="about">
      <div className="storefront-about-inner">
        <div className="storefront-about-media">
          {content.mainImageUrl ? <div aria-label={local(content.mainImageAlt)} className="storefront-about-main-image" role="img" style={{ backgroundImage: `url(${content.mainImageUrl})` }} /> : <div className="storefront-about-main-image storefront-about-image-fallback"><span>E&amp;O</span></div>}
          {content.secondaryImageUrl ? <div aria-label={local(content.secondaryImageAlt)} className="storefront-about-secondary-image" role="img" style={{ backgroundImage: `url(${content.secondaryImageUrl})` }} /> : null}
        </div>
        <div className="storefront-about-copy">
          <p className="storefront-about-eyebrow">{local(content.eyebrow)}</p>
          <h2>{local(content.heading)}</h2>
          <p className="storefront-about-description">{local(content.description)}</p>
          {content.highlights.length ? <div className="storefront-about-highlights">{content.highlights.map((highlight, index) => <article key={index}><strong>{local(highlight.value)}</strong><span>{local(highlight.label)}</span></article>)}</div> : null}
        </div>
      </div>
    </section>
  );
}

function ServiceCard({
  eyebrow,
  minutes,
  unit,
  tone,
}: {
  eyebrow: string;
  minutes: number;
  unit: string;
  tone: "dark" | "accent";
}) {
  return (
    <div className={"rounded-[2rem] p-7 sm:p-8 " + (tone === "dark" ? "bg-ink text-ivory" : "bg-ember text-white")}>
      <p className="text-xs font-bold uppercase tracking-[0.18em] opacity-60">{eyebrow}</p>
      <p className="mt-3 text-4xl font-bold tracking-[-0.05em]">
        {minutes} <span className="text-base opacity-60">{unit}</span>
      </p>
    </div>
  );
}

function formatMoney(cents: number, locale: "de" | "en") {
  return new Intl.NumberFormat(locale === "de" ? "de-DE" : "en-DE", {
    style: "currency",
    currency: restaurant.currency,
  }).format(cents / 100);
}
