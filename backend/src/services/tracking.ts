import { HttpError } from "../errors/http-error";
import { OrderModel, orderStatuses } from "../models/Order";
import { hashTrackingToken } from "../security/tracking-token";

type TrackingOrderRecord = {
  orderNumber: string;
  status: (typeof orderStatuses)[number];
  fulfilment: {
    type: "delivery" | "pickup";
    timing: "asap" | "scheduled";
    scheduledFor?: Date;
  };
  items: Array<{
    name: string;
    quantity: number;
    lineTotalCents: number;
  }>;
  pricing: {
    currency: "EUR";
    itemsSubtotalCents: number;
    discountCents: number;
    deliveryFeeCents: number;
    tipCents: number;
    totalCents: number;
  };
  statusHistory: Array<{
    status: (typeof orderStatuses)[number];
    at: Date;
  }>;
  createdAt: Date;
  updatedAt: Date;
};

export async function getOrderTracking(orderNumber: string, token: string) {
  const order = (await OrderModel.findOne({
    orderNumber,
    trackingTokenHash: hashTrackingToken(token),
  })
    .select({
      orderNumber: 1,
      status: 1,
      "fulfilment.type": 1,
      "fulfilment.timing": 1,
      "fulfilment.scheduledFor": 1,
      "items.name": 1,
      "items.quantity": 1,
      "items.lineTotalCents": 1,
      pricing: 1,
      "statusHistory.status": 1,
      "statusHistory.at": 1,
      createdAt: 1,
      updatedAt: 1,
    })
    .lean()
    .exec()) as unknown as TrackingOrderRecord | null;

  if (!order) {
    throw new HttpError(
      404,
      "TRACKING_NOT_FOUND",
      "The order or tracking token is invalid.",
    );
  }

  return {
    orderNumber: order.orderNumber,
    status: order.status,
    fulfilment: {
      type: order.fulfilment.type,
      timing: order.fulfilment.timing,
      scheduledFor: order.fulfilment.scheduledFor?.toISOString() ?? null,
    },
    items: order.items,
    pricing: order.pricing,
    statusHistory: order.statusHistory.map((entry) => ({
      status: entry.status,
      at: entry.at.toISOString(),
    })),
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
  };
}
