import { Lock } from "lucide-react";
import { formatCents } from "../utils/pricing.js";

function Row({ label, note, value, tone }) {
  return (
    <div className={`receipt__row ${tone ? `receipt__row--${tone}` : ""}`}>
      <dt>
        {label}
        {note && <small>{note}</small>}
      </dt>
      <dd>{value}</dd>
    </div>
  );
}

export default function CartSummary({
  totals,
  deliveryMethod,
  areaName,
  canCheckout,
  isRedirecting,
  checkoutError,
  onCheckout,
}) {
  const { subtotal, deliveryFee, promoDiscount, extraDiscount, total } = totals;

  const deliveryNote =
    deliveryMethod === "pickup" ? "Pickup" : areaName ? areaName : "Choose an area";

  return (
    <section className="receipt" aria-labelledby="summary-title">
      <h2 id="summary-title" className="receipt__title">
        Order summary
      </h2>

      <dl className="receipt__rows">
        <Row label="Subtotal" value={formatCents(subtotal)} />
        <Row label="Delivery fee" note={deliveryNote} value={formatCents(deliveryFee)} />
        {promoDiscount > 0 && (
          <Row
            label="Promo discount"
            note="20% off subtotal"
            value={`-${formatCents(promoDiscount)}`}
            tone="saving"
          />
        )}
        {extraDiscount > 0 && (
          <Row
            label="Extra discount"
            note="10% off orders over $200"
            value={`-${formatCents(extraDiscount)}`}
            tone="saving"
          />
        )}
      </dl>

      <div className="receipt__total">
        <span>Total</span>
        <strong>{formatCents(total)}</strong>
      </div>

      {checkoutError && (
        <p className="feedback feedback--error" role="alert">
          {checkoutError}
        </p>
      )}

      <button
        type="button"
        className="btn btn--primary btn--block"
        onClick={onCheckout}
        disabled={!canCheckout || isRedirecting}
      >
        <Lock size={18} aria-hidden="true" />
        {isRedirecting ? "Opening secure checkout…" : "Pay with Stripe"}
      </button>

      {!canCheckout && (
        <p className="receipt__hint">Choose a delivery area to continue.</p>
      )}
    </section>
  );
}
