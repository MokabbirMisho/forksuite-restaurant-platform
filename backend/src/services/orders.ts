import { randomBytes } from "node:crypto";

import type { Types } from "mongoose";

import { HttpError } from "../errors/http-error";
import { OrderModel } from "../models/Order";
import { ProductModel } from "../models/Product";
import { RestaurantModel } from "../models/Restaurant";
import { createTrackingToken, hashTrackingToken } from "../security/tracking-token";
import type { CheckoutOrderInput } from "../validation/order";
import { calculateOrderPricing } from "./order-pricing";

type LocalizedText = { de: string; en: string };
type ProductOption = {
  key: string;
  name: LocalizedText;
  priceDeltaCents: number;
  isActive: boolean;
};
type ProductRecord = {
  _id: Types.ObjectId;
  slug: string;
  name: LocalizedText;
  basePriceCents: number;
  sizes: ProductOption[];
  extras: ProductOption[];
};
type RestaurantRecord = {
  _id: Types.ObjectId;
  ordering: {
    onlineOrderingEnabled: boolean;
    delivery: {
      enabled: boolean;
      flatFeeCents: number;
      minimumOrderCents: number;
    };
    pickup: { enabled: boolean };
    allowAsap: boolean;
    allowScheduled: boolean;
    autoAcceptOrders: boolean;
  };
};

function localized(value: LocalizedText, locale: "de" | "en") {
  return value[locale] || value.de || value.en;
}

function createOrderNumber() {
  const date = new Date().toISOString().slice(0, 10).replaceAll("-", "");
  return `FS-${date}-${randomBytes(3).toString("hex").toUpperCase()}`;
}

function isDuplicateKeyError(error: unknown): error is { code: number } {
  return typeof error === "object" && error !== null && "code" in error && error.code === 11000;
}

export async function createOrder(input: CheckoutOrderInput, slug = process.env.DEFAULT_RESTAURANT_SLUG ?? "ember-and-oak") {
  const restaurant = (await RestaurantModel.findOne({ slug })
    .select({ ordering: 1 })
    .lean()
    .exec()) as unknown as RestaurantRecord | null;

  if (!restaurant?.ordering.onlineOrderingEnabled) {
    throw new HttpError(409, "ORDERING_CLOSED", "Online ordering is currently unavailable.");
  }

  if (input.fulfilment.type === "delivery" && !restaurant.ordering.delivery.enabled) {
    throw new HttpError(409, "DELIVERY_UNAVAILABLE", "Delivery is currently unavailable.");
  }

  if (input.fulfilment.type === "pickup" && !restaurant.ordering.pickup.enabled) {
    throw new HttpError(409, "PICKUP_UNAVAILABLE", "Pickup is currently unavailable.");
  }

  if (input.fulfilment.timing === "asap" && !restaurant.ordering.allowAsap) {
    throw new HttpError(409, "ASAP_UNAVAILABLE", "ASAP orders are currently unavailable.");
  }

  if (input.fulfilment.timing === "scheduled" && !restaurant.ordering.allowScheduled) {
    throw new HttpError(409, "SCHEDULING_UNAVAILABLE", "Scheduled orders are unavailable.");
  }

  const productSlugs = [...new Set(input.items.map((item) => item.productId))];
  const products = (await ProductModel.find({
    slug: { $in: productSlugs },
    isActive: true,
    isAvailable: true,
    restaurantId: restaurant._id,
  })
    .select({ _id: 1, slug: 1, name: 1, basePriceCents: 1, sizes: 1, extras: 1 })
    .lean()
    .exec()) as unknown as ProductRecord[];
  const productBySlug = new Map(products.map((product) => [product.slug, product]));
  const missingProducts = productSlugs.filter((slug) => !productBySlug.has(slug));

  if (missingProducts.length) {
    throw new HttpError(
      409,
      "PRODUCT_UNAVAILABLE",
      "One or more products are no longer available.",
      { productIds: missingProducts },
    );
  }

  const itemSnapshots = input.items.map((item) => {
    const product = productBySlug.get(item.productId);
    if (!product) throw new HttpError(409, "PRODUCT_UNAVAILABLE", "Product unavailable.");

    const options: Array<{ key: string; name: string; priceDeltaCents: number }> = [];
    let unitPriceCents = product.basePriceCents;

    if (item.sizeKey) {
      const size = product.sizes.find(
        (option) => option.key === item.sizeKey && option.isActive,
      );
      if (!size) {
        throw new HttpError(409, "OPTION_UNAVAILABLE", "A selected size is unavailable.");
      }
      unitPriceCents += size.priceDeltaCents;
      options.push({
        key: size.key,
        name: localized(size.name, input.locale),
        priceDeltaCents: size.priceDeltaCents,
      });
    }

    for (const extraKey of item.extraKeys) {
      const extra = product.extras.find(
        (option) => option.key === extraKey && option.isActive,
      );
      if (!extra) {
        throw new HttpError(409, "OPTION_UNAVAILABLE", "A selected extra is unavailable.");
      }
      unitPriceCents += extra.priceDeltaCents;
      options.push({
        key: extra.key,
        name: localized(extra.name, input.locale),
        priceDeltaCents: extra.priceDeltaCents,
      });
    }

    return {
      sourceProductId: product._id,
      name: localized(product.name, input.locale),
      unitPriceCents,
      quantity: item.quantity,
      options,
      note: item.note ?? "",
      lineTotalCents: unitPriceCents * item.quantity,
    };
  });

  const deliveryFeeCents =
    input.fulfilment.type === "delivery" ? restaurant.ordering.delivery.flatFeeCents : 0;
  const pricing = calculateOrderPricing(itemSnapshots, deliveryFeeCents);

  if (
    input.fulfilment.type === "delivery" &&
    pricing.itemsSubtotalCents < restaurant.ordering.delivery.minimumOrderCents
  ) {
    throw new HttpError(
      422,
      "MINIMUM_ORDER_NOT_MET",
      "The delivery minimum has not been met.",
      { minimumOrderCents: restaurant.ordering.delivery.minimumOrderCents },
    );
  }

  const acceptedAt = new Date();
  const status = restaurant.ordering.autoAcceptOrders ? "accepted" : "payment_pending";

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const orderNumber = createOrderNumber();
    const trackingToken = createTrackingToken();
    const trackingTokenHash = hashTrackingToken(trackingToken);

    try {
      await OrderModel.create({
        restaurantId: restaurant._id,
        orderNumber,
        trackingTokenHash,
        locale: input.locale,
        status,
        customer: input.customer,
        fulfilment: {
          type: input.fulfilment.type,
          timing: input.fulfilment.timing,
          scheduledFor: input.fulfilment.scheduledFor
            ? new Date(input.fulfilment.scheduledFor)
            : undefined,
          address: input.fulfilment.address,
        },
        items: itemSnapshots,
        pricing,
        payment: { method: "cash", status: "pending" },
        legal: {
          termsVersion: "2026-08-17",
          cancellationPolicyVersion: "2026-08-17",
          privacyVersion: "2026-08-17",
          acceptedAt,
          checkoutLanguage: input.locale,
        },
        statusHistory: [{ status, at: acceptedAt, note: "Order submitted online." }],
      });

      return {
        orderNumber,
        trackingToken,
        status,
        fulfilmentType: input.fulfilment.type,
        pricing,
        createdAt: acceptedAt.toISOString(),
      };
    } catch (error) {
      if (isDuplicateKeyError(error) && attempt < 2) continue;
      throw error;
    }
  }

  throw new HttpError(500, "ORDER_NUMBER_FAILED", "Could not allocate an order number.");
}
