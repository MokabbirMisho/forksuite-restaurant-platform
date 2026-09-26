import { HomepageSlideModel } from "../models/HomepageSlide";
import { SliderSettingsModel } from "../models/SliderSettings";
import { RestaurantModel } from "../models/Restaurant";

export async function getPublicSlider(slug = process.env.DEFAULT_RESTAURANT_SLUG ?? "ember-and-oak") {
  const now = new Date();
  const restaurant = await RestaurantModel.findOne({ slug }).select({ _id: 1 }).lean();
  if (!restaurant) return { isEnabled: false, slides: [] };
  const [settings, slides] = await Promise.all([
    SliderSettingsModel.findOne({ singletonKey: "primary", restaurantId: restaurant._id }).lean(),
    HomepageSlideModel.find({
      restaurantId: restaurant._id,
      status: "published",
      isActive: true,
      $and: [
        { $or: [{ startsAt: null }, { startsAt: { $lte: now } }] },
        { $or: [{ endsAt: null }, { endsAt: { $gt: now } }] },
      ],
    }).sort({ displayOrder: 1, createdAt: 1 }).lean(),
  ]);

  return {
    isEnabled: settings?.isEnabled ?? false,
    slides: slides.map((slide) => ({
      id: slide._id.toString(),
      title: { de: slide.title.de, en: slide.title.en || slide.title.de },
      subtitle: { de: slide.subtitle.de, en: slide.subtitle.en || slide.subtitle.de },
      buttonLabel: { de: slide.buttonLabel.de, en: slide.buttonLabel.en || slide.buttonLabel.de },
      buttonUrl: slide.buttonUrl,
      desktopImageUrl: slide.desktopImageUrl,
      mobileImageUrl: slide.mobileImageUrl || slide.desktopImageUrl,
      textPosition: slide.textPosition,
      overlayOpacity: slide.overlayOpacity,
    })),
  };
}
