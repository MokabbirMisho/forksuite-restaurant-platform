import { HttpError } from "../errors/http-error";
import { OrderModel } from "../models/Order";

type CustomerAggregate = {
  _id: string;
  customerRef: { toString(): string };
  fullName: string;
  phone: string;
  orderCount: number;
  completedOrders: number;
  cancelledOrders: number;
  totalSpentCents: number;
  firstOrderAt: Date;
  lastOrderAt: Date;
};

function safeSearch(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function listAdminCustomers(input: { q?: string; limit: number; restaurantId?: string | null }) {
  const match = input.q ? {
    $or: [
      { "customer.fullName": new RegExp(safeSearch(input.q), "i") },
      { "customer.email": new RegExp(safeSearch(input.q), "i") },
      { "customer.phone": new RegExp(safeSearch(input.q), "i") },
    ],
  } : {};
  if (input.restaurantId) Object.assign(match, { restaurantId: input.restaurantId });

  const baseGroup = {
    _id: "$customer.email",
    customerRef: { $first: "$_id" },
    fullName: { $first: "$customer.fullName" },
    phone: { $first: "$customer.phone" },
    orderCount: { $sum: 1 },
    completedOrders: { $sum: { $cond: [{ $in: ["$status", ["picked_up", "delivered"]] }, 1, 0] } },
    cancelledOrders: { $sum: { $cond: [{ $eq: ["$status", "cancelled"] }, 1, 0] } },
    totalSpentCents: { $sum: { $cond: [{ $ne: ["$status", "cancelled"] }, "$pricing.totalCents", 0] } },
    firstOrderAt: { $min: "$createdAt" },
    lastOrderAt: { $max: "$createdAt" },
  };

  const [customers, metricRows] = await Promise.all([
    OrderModel.aggregate<CustomerAggregate>([
      { $match: match },
      { $sort: { createdAt: -1 } },
      { $group: baseGroup },
      { $sort: { lastOrderAt: -1 } },
      { $limit: input.limit },
    ]),
    OrderModel.aggregate<{ totalCustomers: number; returningCustomers: number; totalOrders: number; totalSpentCents: number }>([
      { $sort: { createdAt: -1 } },
      { $group: baseGroup },
      {
        $group: {
          _id: null,
          totalCustomers: { $sum: 1 },
          returningCustomers: { $sum: { $cond: [{ $gt: ["$orderCount", 1] }, 1, 0] } },
          totalOrders: { $sum: "$orderCount" },
          totalSpentCents: { $sum: "$totalSpentCents" },
        },
      },
    ]),
  ]);

  const metrics = metricRows[0] ?? { totalCustomers: 0, returningCustomers: 0, totalOrders: 0, totalSpentCents: 0 };
  return {
    metrics: {
      ...metrics,
      averageCustomerValueCents: metrics.totalCustomers ? Math.round(metrics.totalSpentCents / metrics.totalCustomers) : 0,
    },
    customers: customers.map((customer) => ({
      id: customer.customerRef.toString(),
      email: customer._id,
      fullName: customer.fullName,
      phone: customer.phone,
      orderCount: customer.orderCount,
      completedOrders: customer.completedOrders,
      cancelledOrders: customer.cancelledOrders,
      totalSpentCents: customer.totalSpentCents,
      firstOrderAt: customer.firstOrderAt.toISOString(),
      lastOrderAt: customer.lastOrderAt.toISOString(),
      accountType: "guest" as const,
    })),
  };
}

export async function getAdminCustomerDetails(customerRef: string, restaurantId?: string | null) {
  const reference = await OrderModel.findOne({ _id: customerRef, ...(restaurantId ? { restaurantId } : {}) }).select({ customer: 1 }).lean();
  const email = reference?.customer?.email;
  if (!email) throw new HttpError(404, "CUSTOMER_NOT_FOUND", "Customer not found.");

  const orders = await OrderModel.find({ "customer.email": email, ...(restaurantId ? { restaurantId } : {}) })
    .sort({ createdAt: -1 })
    .limit(50)
    .select({ orderNumber: 1, status: 1, customer: 1, fulfilment: 1, items: 1, pricing: 1, payment: 1, createdAt: 1 })
    .lean();
  if (!orders.length) throw new HttpError(404, "CUSTOMER_NOT_FOUND", "Customer not found.");
  const latest = orders[0]!;
  return {
    customer: {
      id: customerRef,
      fullName: latest.customer?.fullName ?? "",
      email,
      phone: latest.customer?.phone ?? "",
      accountType: "guest" as const,
    },
    orders: orders.map((order) => ({
      orderNumber: order.orderNumber,
      status: order.status,
      fulfilmentType: order.fulfilment?.type,
      itemCount: order.items.reduce((sum, item) => sum + item.quantity, 0),
      totalCents: order.pricing?.totalCents ?? 0,
      paymentMethod: order.payment?.method,
      createdAt: order.createdAt.toISOString(),
    })),
  };
}
