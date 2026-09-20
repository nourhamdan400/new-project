import "dotenv/config";
import cors from "cors";
import express from "express";
import Stripe from "stripe";
import { AREAS, PROMO_CODE, calculateTotals } from "./pricing.js";

const { STRIPE_SECRET_KEY, CLIENT_URL = "http://localhost:5173", PORT = 4242 } = process.env;

if (!STRIPE_SECRET_KEY) {
  console.error("Missing STRIPE_SECRET_KEY. Copy server/.env.example to server/.env and add your key.");
  process.exit(1);
}

const stripe = new Stripe(STRIPE_SECRET_KEY);
const app = express();

app.use(cors({ origin: CLIENT_URL }));
app.use(express.json({ limit: "10kb" }));

class BadRequestError extends Error {}

function parseItems(items) {
  const isValidList = Array.isArray(items) && items.length > 0 && items.length <= 50;
  if (!isValidList) throw new BadRequestError("Your cart is empty or invalid.");

  return items.map(({ id, qty }) => {
    const isValid =
      Number.isInteger(id) && id > 0 && Number.isInteger(qty) && qty >= 1 && qty <= 99;
    if (!isValid) throw new BadRequestError("Cart contains an invalid item.");
    return { id, qty };
  });
}

async function fetchProduct(id) {
  const response = await fetch(
    `https://dummyjson.com/products/${id}?select=title,price,thumbnail`
  );
  if (!response.ok) throw new BadRequestError(`Product ${id} was not found.`);
  return response.json();
}

app.get("/health", (_req, res) => res.json({ ok: true }));

app.post("/create-checkout-session", async (req, res) => {
  try {
    const { items, deliveryMethod, area, promoCode } = req.body;
    const cartItems = parseItems(items);

    if (!["pickup", "delivery"].includes(deliveryMethod)) {
      throw new BadRequestError("Choose pickup or delivery.");
    }
    if (deliveryMethod === "delivery" && !AREAS.some((entry) => entry.name === area)) {
      throw new BadRequestError("Choose a valid delivery area.");
    }

    const promoApplied =
      typeof promoCode === "string" && promoCode.trim().toLowerCase() === PROMO_CODE;

    const products = await Promise.all(cartItems.map((item) => fetchProduct(item.id)));
    const pricedItems = products.map((product, index) => ({
      ...product,
      qty: cartItems[index].qty,
    }));

    const totals = calculateTotals({
      items: pricedItems,
      deliveryMethod,
      areaName: area,
      promoApplied,
    });

    const lineItems = pricedItems.map((item) => ({
      quantity: item.qty,
      price_data: {
        currency: "usd",
        unit_amount: Math.round(item.price * 100),
        product_data: { name: item.title, images: [item.thumbnail] },
      },
    }));

    if (totals.deliveryFee > 0) {
      lineItems.push({
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: totals.deliveryFee,
          product_data: { name: `Delivery to ${totals.area.name}` },
        },
      });
    }

    const totalDiscount = totals.promoDiscount + totals.extraDiscount;
    const discounts = [];

    if (totalDiscount > 0) {
      const coupon = await stripe.coupons.create({
        amount_off: totalDiscount,
        currency: "usd",
        duration: "once",
        name: "Order discounts",
      });
      discounts.push({ coupon: coupon.id });
    }

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: lineItems,
      discounts,
      success_url: `${CLIENT_URL}/cart?status=success`,
      cancel_url: `${CLIENT_URL}/cart?status=cancelled`,
      metadata: { deliveryMethod, area: area || "" },
    });

    res.json({ url: session.url });
  } catch (error) {
    if (error instanceof BadRequestError) {
      return res.status(400).json({ error: error.message });
    }
    console.error("Checkout error:", error.message);
    res.status(500).json({ error: "Could not create checkout session." });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
