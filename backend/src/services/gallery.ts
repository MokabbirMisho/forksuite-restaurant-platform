import { GalleryContentModel } from "../models/GalleryContent";

export const defaultGalleryPayload = {
  eyebrow: { de: "Aus unserer Küche", en: "From our kitchen" },
  heading: { de: "Ein Blick hinter die Kulissen", en: "A look behind the scenes" },
  description: {
    de: "Frische Zutaten, ehrliches Handwerk und ein Ort zum Zusammenkommen.",
    en: "Fresh ingredients, honest craft, and a place to come together.",
  },
  images: [
    {
      key: "demo-dining-room",
      imageUrl: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=85",
      alt: { de: "Einladender Gastraum des Restaurants", en: "Welcoming restaurant dining room" },
      caption: { de: "Unser Gastraum", en: "Our dining room" },
      displayOrder: 0,
      isActive: true,
    },
    {
      key: "demo-seasonal-dish",
      imageUrl: "https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?auto=format&fit=crop&w=1200&q=85",
      alt: { de: "Saisonal angerichtetes Gericht", en: "Seasonally plated dish" },
      caption: { de: "Saisonal gekocht", en: "Cooked seasonally" },
      displayOrder: 1,
      isActive: true,
    },
    {
      key: "demo-table-service",
      imageUrl: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1200&q=85",
      alt: { de: "Gedeckter Tisch im Restaurant", en: "Set table inside the restaurant" },
      caption: { de: "Zeit zum Genießen", en: "Time to enjoy" },
      displayOrder: 2,
      isActive: true,
    },
  ],
  isVisible: true,
} as const;

function localized(value: { de: string; en: string }) {
  return { de: value.de, en: value.en || value.de };
}

export async function getPublicGalleryContent() {
  const content = await GalleryContentModel.findOne({ singletonKey: "primary" }).select({ published: 1 }).lean();
  const published = content?.published ?? defaultGalleryPayload;
  return {
    eyebrow: localized(published.eyebrow),
    heading: localized(published.heading),
    description: localized(published.description),
    images: [...published.images]
      .filter((image) => image.isActive)
      .sort((a, b) => a.displayOrder - b.displayOrder)
      .map((image) => ({
        key: image.key,
        imageUrl: image.imageUrl,
        alt: localized(image.alt),
        caption: localized(image.caption),
      })),
    isVisible: published.isVisible,
  };
}
