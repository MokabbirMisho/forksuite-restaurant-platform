import { NewsTickerMessageModel } from "../models/NewsTickerMessage";
import { RestaurantModel } from "../models/Restaurant";

export async function getPublicNewsTicker(slug = process.env.DEFAULT_RESTAURANT_SLUG ?? "ember-and-oak") {
  const now = new Date();
  const restaurant = await RestaurantModel.findOne({ slug }).select({ _id: 1 }).lean();
  const messages = await NewsTickerMessageModel.find({
    restaurantId: restaurant?._id,
    status: "published",
    isActive: true,
    $and: [
      { $or: [{ startsAt: null }, { startsAt: { $lte: now } }] },
      { $or: [{ endsAt: null }, { endsAt: { $gt: now } }] },
    ],
  }).sort({ displayOrder: 1, createdAt: 1 }).lean();

  return {
    messages: messages.map((message) => ({
      id: message._id.toString(),
      message: {
        de: message.message.de,
        en: message.message.en || message.message.de,
      },
      linkUrl: message.linkUrl,
      backgroundColor: message.backgroundColor,
      textColor: message.textColor,
    })),
  };
}
