import { OrderModel } from "../models/Order";
import { listCurrentAdminOrders } from "./admin-orders";

type DailyAggregate = { _id: string; orders: number; revenueCents: number };
type PeriodAggregate = {
  orders: number;
  revenueCents: number;
  activeOrders: number;
  completedOrders: number;
  customerEmails: string[];
};

export function localDateKey(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const value = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";
  return `${value("year")}-${value("month")}-${value("day")}`;
}

export function buildLastSevenDayKeys(now: Date, timeZone: string) {
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(now.getTime() - (6 - index) * 24 * 60 * 60 * 1000);
    return localDateKey(date, timeZone);
  });
}

function periodPipeline(dateFormat: "%Y-%m-%d" | "%Y-%m", dateKey: string, timeZone: string) {
  return [
    {
      $match: {
        $expr: {
          $eq: [
            { $dateToString: { format: dateFormat, date: "$createdAt", timezone: timeZone } },
            dateKey,
          ],
        },
      },
    },
    {
      $group: {
        _id: null,
        orders: { $sum: 1 },
        revenueCents: {
          $sum: { $cond: [{ $ne: ["$status", "cancelled"] }, "$pricing.totalCents", 0] },
        },
        activeOrders: {
          $sum: {
            $cond: [
              { $in: ["$status", ["accepted", "preparing", "ready_for_pickup", "out_for_delivery"]] },
              1,
              0,
            ],
          },
        },
        completedOrders: {
          $sum: { $cond: [{ $in: ["$status", ["picked_up", "delivered"]] }, 1, 0] },
        },
        customerEmails: { $addToSet: "$customer.email" },
      },
    },
  ];
}

const emptyPeriod: PeriodAggregate = {
  orders: 0,
  revenueCents: 0,
  activeOrders: 0,
  completedOrders: 0,
  customerEmails: [],
};

export async function getAdminDashboard(now = new Date(), restaurantId?: string | null) {
  const timeZone = process.env.RESTAURANT_TIME_ZONE ?? "Europe/Berlin";
  const todayKey = localDateKey(now, timeZone);
  const monthKey = todayKey.slice(0, 7);
  const dayKeys = buildLastSevenDayKeys(now, timeZone);
  const chartStart = new Date(now.getTime() - 8 * 24 * 60 * 60 * 1000);

  const [todayRows, monthRows, dailyRows, currentOrders] = await Promise.all([
    OrderModel.aggregate<PeriodAggregate>(periodPipeline("%Y-%m-%d", todayKey, timeZone)),
    OrderModel.aggregate<PeriodAggregate>(periodPipeline("%Y-%m", monthKey, timeZone)),
    OrderModel.aggregate<DailyAggregate>([
      { $match: { createdAt: { $gte: chartStart, $lte: now } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: timeZone } },
          orders: { $sum: 1 },
          revenueCents: {
            $sum: { $cond: [{ $ne: ["$status", "cancelled"] }, "$pricing.totalCents", 0] },
          },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    listCurrentAdminOrders(5, restaurantId),
  ]);

  const today = todayRows[0] ?? emptyPeriod;
  const month = monthRows[0] ?? emptyPeriod;
  const dailyByKey = new Map(dailyRows.map((row) => [row._id, row]));

  return {
    generatedAt: now.toISOString(),
    timeZone,
    today: {
      orders: today.orders,
      revenueCents: today.revenueCents,
      activeOrders: today.activeOrders,
      completedOrders: today.completedOrders,
      uniqueCustomers: today.customerEmails.length,
    },
    month: {
      orders: month.orders,
      revenueCents: month.revenueCents,
      uniqueCustomers: month.customerEmails.length,
      averageOrderValueCents: month.orders ? Math.round(month.revenueCents / month.orders) : 0,
    },
    lastSevenDays: dayKeys.map((date) => ({
      date,
      orders: dailyByKey.get(date)?.orders ?? 0,
      revenueCents: dailyByKey.get(date)?.revenueCents ?? 0,
    })),
    currentOrders,
  };
}
