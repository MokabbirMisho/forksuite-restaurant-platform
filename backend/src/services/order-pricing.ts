export type PricedOrderLine = {
  unitPriceCents: number;
  quantity: number;
};

export function calculateOrderPricing(
  lines: PricedOrderLine[],
  deliveryFeeCents: number,
) {
  const itemsSubtotalCents = lines.reduce(
    (sum, line) => sum + line.unitPriceCents * line.quantity,
    0,
  );

  return {
    currency: "EUR" as const,
    itemsSubtotalCents,
    discountCents: 0,
    deliveryFeeCents,
    tipCents: 0,
    totalCents: itemsSubtotalCents + deliveryFeeCents,
  };
}
