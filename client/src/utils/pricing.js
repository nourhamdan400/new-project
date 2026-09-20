import { areas } from "../data/areas.js";

export const PROMO_CODE = "moh123";
export const PROMO_RATE = 0.2;
export const EXTRA_DISCOUNT_THRESHOLD = 20000;
export const EXTRA_DISCOUNT_RATE = 0.1;

export const toCents = (dollars) => Math.round(dollars * 100);

export const formatCents = (cents) => `$${(cents / 100).toFixed(2)}`;

export const isValidPromoCode = (code) =>
  code.trim().toLowerCase() === PROMO_CODE;

export function calculateTotals({ cart, deliveryMethod, areaName, promoApplied }) {
  const subtotal = cart.reduce(
    (total, item) => total + toCents(item.price) * item.qty,
    0
  );

  const selectedArea =
    deliveryMethod === "delivery"
      ? areas.find((area) => area.name === areaName)
      : null;

  const deliveryFee = selectedArea ? toCents(selectedArea.price) : 0;
  const promoDiscount = promoApplied ? Math.round(subtotal * PROMO_RATE) : 0;
  const extraDiscount =
    subtotal > EXTRA_DISCOUNT_THRESHOLD
      ? Math.round(subtotal * EXTRA_DISCOUNT_RATE)
      : 0;

  const total = subtotal + deliveryFee - promoDiscount - extraDiscount;

  return { subtotal, deliveryFee, promoDiscount, extraDiscount, total };
}
