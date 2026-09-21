"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import type { Locale } from "@/config/restaurant";
import type { PublicSlide } from "@/data/slider";

export function HomepageSlider({ locale, slides }: { locale: Locale; slides: PublicSlide[] }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (slides.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setIndex((value) => (value + 1) % slides.length), 7000);
    return () => window.clearInterval(timer);
  }, [slides]);

  const slide = slides[index % slides.length];
  if (!slide) return null;
  const title = slide.title[locale] || slide.title.de;
  const subtitle = slide.subtitle[locale] || slide.subtitle.de;
  const buttonLabel = slide.buttonLabel[locale] || slide.buttonLabel.de;
  const buttonHref = localizeLink(slide.buttonUrl, locale);
  const external = /^https?:\/\//i.test(slide.buttonUrl);

  return (
    <section aria-label="Homepage promotions" aria-roledescription="carousel" className="homepage-slider">
      <div className="homepage-slide-media homepage-slide-media-desktop" style={slide.desktopImageUrl ? { backgroundImage: `url(${slide.desktopImageUrl})` } : undefined} />
      <div className="homepage-slide-media homepage-slide-media-mobile" style={slide.mobileImageUrl ? { backgroundImage: `url(${slide.mobileImageUrl})` } : undefined} />
      <div className="homepage-slide-overlay" style={{ backgroundColor: `rgba(0,0,0,${slide.overlayOpacity / 100})` }} />
      <div className={`homepage-slide-content homepage-slide-content-${slide.textPosition}`}>
        <div>
          <p className="homepage-slide-eyebrow">Ember &amp; Oak</p>
          <h1>{title}</h1>
          {subtitle ? <p className="homepage-slide-subtitle">{subtitle}</p> : null}
          {buttonLabel && slide.buttonUrl ? external ? (
            <a className="homepage-slide-button" href={buttonHref} rel="noreferrer" target="_blank">{buttonLabel}</a>
          ) : (
            <Link className="homepage-slide-button" href={buttonHref}>{buttonLabel}</Link>
          ) : null}
        </div>
      </div>
      {slides.length > 1 ? (
        <div className="homepage-slider-controls">
          <button aria-label="Previous slide" onClick={() => setIndex((value) => (value - 1 + slides.length) % slides.length)} type="button">←</button>
          <div>{slides.map((item, itemIndex) => <button aria-label={`Show slide ${itemIndex + 1}`} aria-current={itemIndex === index} className={itemIndex === index ? "active" : ""} key={item.id} onClick={() => setIndex(itemIndex)} type="button" />)}</div>
          <button aria-label="Next slide" onClick={() => setIndex((value) => (value + 1) % slides.length)} type="button">→</button>
        </div>
      ) : null}
    </section>
  );
}

function localizeLink(url: string, locale: Locale) {
  if (/^https?:\/\//i.test(url) || /^\/(de|en)(\/|#|$)/.test(url)) return url;
  if (url === "/") return `/${locale}`;
  if (url.startsWith("#")) return `/${locale}${url}`;
  return `/${locale}${url}`;
}
