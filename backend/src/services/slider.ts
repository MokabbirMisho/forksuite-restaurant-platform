import { HomepageSlideModel } from "../models/HomepageSlide";
import { SliderSettingsModel } from "../models/SliderSettings";

export async function getPublicSlider() {
  const now = new Date();
  const [settings, slides] = await Promise.all([
    SliderSettingsModel.findOne({ singletonKey: "primary" }).lean(),
    HomepageSlideModel.find({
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
