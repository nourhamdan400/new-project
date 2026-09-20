export const AREAS = [
  { name: "Nablus", price: 5 },
  { name: "Ramallah", price: 8 },
  { name: "Jenin", price: 7 },
  { name: "Hebron", price: 10 },
];

export const PROMO_CODE = "moh123";
export const PROMO_RATE = 0.2;
export const EXTRA_DISCOUNT_THRESHOLD = 20000;
export const EXTRA_DISCOUNT_RATE = 0.1;

export const toCents = (dollars) => Math.round(dollars * 100);

export function calculateTotals({ items, deliveryMethod, areaName, promoApplied }) {
  const subtotal = items.reduce(
    (total, item) => total + toCents(item.price) * item.qty,
    0
  );

  const area =
    deliveryMethod === "delivery"
      ? AREAS.find((entry) => entry.name === areaName)
      : null;

  const deliveryFee = area ? toCents(area.price) : 0;
  const promoDiscount = promoApplied ? Math.round(subtotal * PROMO_RATE) : 0;
  const extraDiscount =
    subtotal > EXTRA_DISCOUNT_THRESHOLD
      ? Math.round(subtotal * EXTRA_DISCOUNT_RATE)
      : 0;

  const total = subtotal + deliveryFee - promoDiscount - extraDiscount;

  return { subtotal, deliveryFee, promoDiscount, extraDiscount, total, area };
}
