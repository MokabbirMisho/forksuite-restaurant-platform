import { HttpError } from "../errors/http-error";
import { OrderModel, type Order, orderStatuses } from "../models/Order";

type OrderStatus = (typeof orderStatuses)[number];
type EditableOrderStatus =
  | "preparing"
  | "ready_for_pickup"
  | "out_for_delivery"
  | "picked_up"
  | "delivered"
  | "cancelled";

const allowedTransitions: Partial<Record<OrderStatus, readonly EditableOrderStatus[]>> = {
  accepted: ["preparing", "cancelled"],
  preparing: ["ready_for_pickup", "out_for_delivery", "cancelled"],
  ready_for_pickup: ["picked_up", "cancelled"],
  out_for_delivery: ["delivered", "cancelled"],
};

type AdminOrderRecord = Omit<Order, "fulfilment" | "payment"> & {
  _id: { toString(): string };
  createdAt: Date;
  updatedAt: Date;
  fulfilment: NonNullable<Order["fulfilment"]>;
  payment: NonNullable<Order["payment"]>;
};

export function getAllowedOrderTransitions(status: OrderStatus, fulfilmentType: "delivery" | "pickup") {
  const candidates = allowedTransitions[status] ?? [];
  return candidates.filter((candidate) => {
    if (candidate === "ready_for_pickup" || candidate === "picked_up") return fulfilmentType === "pickup";
    if (candidate === "out_for_delivery" || candidate === "delivered") return fulfilmentType === "delivery";
    return true;
  });
}

function toAdminOrder(order: AdminOrderRecord) {
  return {
    id: order._id.toString(),
    orderNumber: order.orderNumber,
    status: order.status,
    locale: order.locale,
    customer: order.customer,
    fulfilment: {
      type: order.fulfilment.type,
      timing: order.fulfilment.timing,
      scheduledFor: order.fulfilment.scheduledFor ?? null,
      address: order.fulfilment.address
        ? {
            street: order.fulfilment.address.street ?? "",
            postalCode: order.fulfilment.address.postalCode ?? "",
            city: order.fulfilment.address.city ?? "",
            additionalInfo: order.fulfilment.address.additionalInfo ?? "",
          }
        : null,
    },
    items: order.items.map((item) => ({
      name: item.name,
      quantity: item.quantity,
      lineTotalCents: item.lineTotalCents,
      note: item.note,
      options: item.options,
    })),
    pricing: order.pricing,
    payment: {
      method: order.payment.method,
      status: order.payment.status,
    },
    statusHistory: order.statusHistory,
    allowedTransitions: getAllowedOrderTransitions(order.status, order.fulfilment.type),
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
  };
}

export async function listCurrentAdminOrders(limit = 5, restaurantId?: string | null) {
  const orders = (await OrderModel.find({
    status: { $in: ["accepted", "preparing", "ready_for_pickup", "out_for_delivery"] },
    ...(restaurantId ? { restaurantId } : {}),
  })
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean()) as unknown as AdminOrderRecord[];
  return orders.map(toAdminOrder);
}

export async function listAdminOrders(input: { status?: OrderStatus; q?: string; limit: number; restaurantId?: string | null }) {
  const filter: Record<string, unknown> = {};
  if (input.restaurantId) filter.restaurantId = input.restaurantId;
  if (input.status) filter.status = input.status;
  if (input.q) {
    const safeQuery = input.q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const query = new RegExp(safeQuery, "i");
    filter.$or = [
      { orderNumber: query },
      { "customer.fullName": query },
      { "customer.email": query },
      { "customer.phone": query },
    ];
  }

  const orders = (await OrderModel.find(filter)
    .sort({ createdAt: -1 })
    .limit(input.limit)
    .lean()) as unknown as AdminOrderRecord[];

  return { orders: orders.map(toAdminOrder) };
}

export async function updateAdminOrderStatus(orderNumber: string, nextStatus: EditableOrderStatus, restaurantId?: string | null) {
  const order = (await OrderModel.findOne({ orderNumber, ...(restaurantId ? { restaurantId } : {}) }).lean()) as unknown as AdminOrderRecord | null;
  if (!order) throw new HttpError(404, "ORDER_NOT_FOUND", "Order not found.");

  if (order.status === nextStatus) return { order: toAdminOrder(order) };
  const allowed = getAllowedOrderTransitions(order.status, order.fulfilment.type);
  if (!allowed.includes(nextStatus)) {
    throw new HttpError(409, "INVALID_STATUS_TRANSITION", "This order status change is not allowed.", {
      currentStatus: order.status,
      allowedTransitions: allowed,
    });
  }

  const now = new Date();
  const updated = (await OrderModel.findOneAndUpdate(
    { orderNumber, status: order.status, ...(restaurantId ? { restaurantId } : {}) },
    {
      $set: { status: nextStatus },
      $push: { statusHistory: { status: nextStatus, at: now, note: "Updated by restaurant owner" } },
    },
    { returnDocument: "after", runValidators: true },
  ).lean()) as unknown as AdminOrderRecord | null;

  if (!updated) {
    throw new HttpError(409, "ORDER_CHANGED", "The order changed. Refresh and try again.");
  }
  return { order: toAdminOrder(updated) };
}
