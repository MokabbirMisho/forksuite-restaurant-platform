import { AboutContentModel } from "../models/AboutContent";
import { RestaurantModel } from "../models/Restaurant";

export const defaultAboutPayload = {
  eyebrow: { de: "Unsere Geschichte", en: "Our story" },
  heading: {
    de: "Ein Nachbarschaftsrestaurant mit offenem Feuer im Herzen.",
    en: "A neighbourhood restaurant with an open-fire heart.",
  },
  description: {
    de: "Wir kochen moderne Wohlfühlgerichte mit saisonalen Produkten und einer kleinen, sorgfältig zusammengestellten Karte.",
    en: "We cook modern comfort food with seasonal produce and a small, carefully considered menu.",
  },
  mainImageUrl: "",
  mainImageAlt: { de: "", en: "" },
  secondaryImageUrl: "",
  secondaryImageAlt: { de: "", en: "" },
  highlights: [
    { label: { de: "Gegründet", en: "Founded" }, value: { de: "2019", en: "2019" } },
    { label: { de: "Standort", en: "Location" }, value: { de: "Berlin", en: "Berlin" } },
  ],
  layout: "image-left",
  isVisible: true,
} as const;

export async function getPublicAboutContent(slug = process.env.DEFAULT_RESTAURANT_SLUG ?? "ember-and-oak") {
  const restaurant = await RestaurantModel.findOne({ slug }).select({ _id: 1 }).lean();
  const content = restaurant ? await AboutContentModel.findOne({ singletonKey: "primary", restaurantId: restaurant._id }).select({ published: 1 }).lean() : null;
  const published = content?.published ?? defaultAboutPayload;
  return {
    ...published,
    eyebrow: { de: published.eyebrow.de, en: published.eyebrow.en || published.eyebrow.de },
    heading: { de: published.heading.de, en: published.heading.en || published.heading.de },
    description: { de: published.description.de, en: published.description.en || published.description.de },
    mainImageAlt: { de: published.mainImageAlt.de, en: published.mainImageAlt.en || published.mainImageAlt.de },
    secondaryImageAlt: { de: published.secondaryImageAlt.de, en: published.secondaryImageAlt.en || published.secondaryImageAlt.de },
    highlights: published.highlights.map((highlight) => ({
      label: { de: highlight.label.de, en: highlight.label.en || highlight.label.de },
      value: { de: highlight.value.de, en: highlight.value.en || highlight.value.de },
    })),
  };
}
