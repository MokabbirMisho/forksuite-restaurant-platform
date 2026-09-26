import { TestimonialsContentModel } from "../models/TestimonialsContent";
import { RestaurantModel } from "../models/Restaurant";

export const defaultTestimonialsPayload = {
  eyebrow: { de: "Stimmen unserer Gäste", en: "Guest stories" },
  heading: { de: "Gerne wieder.", en: "Worth coming back for." },
  description: {
    de: "Was unsere Gäste über Essen, Service und Atmosphäre sagen.",
    en: "What our guests say about the food, service, and atmosphere.",
  },
  testimonials: [
    { key: "demo-review-anna", customerName: "Anna K.", customerDetail: { de: "Berlin", en: "Berlin" }, quote: { de: "Wunderbares Essen, herzliches Team und eine Atmosphäre, in der man gerne länger bleibt.", en: "Wonderful food, a warm team, and an atmosphere that makes you want to stay longer." }, avatarUrl: "", rating: 5, displayOrder: 0, isActive: true },
    { key: "demo-review-daniel", customerName: "Daniel M.", customerDetail: { de: "Abholung", en: "Pickup guest" }, quote: { de: "Die Bestellung war pünktlich fertig, perfekt verpackt und noch genauso gut wie im Restaurant.", en: "The order was ready on time, perfectly packed, and every bit as good as eating in." }, avatarUrl: "", rating: 5, displayOrder: 1, isActive: true },
    { key: "demo-review-sophie", customerName: "Sophie R.", customerDetail: { de: "Stammgast", en: "Regular guest" }, quote: { de: "Eine kleine Karte, starke Aromen und jedes Mal etwas Besonderes.", en: "A focused menu, bold flavours, and something special every time." }, avatarUrl: "", rating: 5, displayOrder: 2, isActive: true },
  ],
  isVisible: true,
} as const;

function localized(value: { de: string; en: string }) { return { de: value.de, en: value.en || value.de }; }

export async function getPublicTestimonialsContent(slug = process.env.DEFAULT_RESTAURANT_SLUG ?? "ember-and-oak") {
  const restaurant = await RestaurantModel.findOne({ slug }).select({ _id: 1 }).lean();
  const content = restaurant ? await TestimonialsContentModel.findOne({ singletonKey: "primary", restaurantId: restaurant._id }).select({ published: 1 }).lean() : null;
  const published = content?.published ?? defaultTestimonialsPayload;
  return {
    eyebrow: localized(published.eyebrow), heading: localized(published.heading), description: localized(published.description),
    testimonials: [...published.testimonials].filter((item) => item.isActive).sort((a, b) => a.displayOrder - b.displayOrder).map((item) => ({
      key: item.key, customerName: item.customerName, customerDetail: localized(item.customerDetail), quote: localized(item.quote), avatarUrl: item.avatarUrl, rating: item.rating,
    })),
    isVisible: published.isVisible,
  };
}
