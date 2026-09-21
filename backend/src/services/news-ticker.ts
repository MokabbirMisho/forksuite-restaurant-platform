import { NewsTickerMessageModel } from "../models/NewsTickerMessage";

export async function getPublicNewsTicker() {
  const now = new Date();
  const messages = await NewsTickerMessageModel.find({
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
