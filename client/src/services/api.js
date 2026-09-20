const PRODUCTS_URL = "https://dummyjson.com/products";
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4242";

export async function fetchProducts() {
  const response = await fetch(
    `${PRODUCTS_URL}?limit=100&select=id,title,price,rating,category,thumbnail`
  );

  if (!response.ok) {
    throw new Error("Could not load products. Check your connection and try again.");
  }

  const data = await response.json();
  return data.products;
}

export async function createCheckoutSession(payload) {
  let response;

  try {
    response = await fetch(`${API_URL}/create-checkout-session`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error("Cannot reach the payment server. Make sure it is running.");
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || "Could not start checkout.");
  }

  return data.url;
}
