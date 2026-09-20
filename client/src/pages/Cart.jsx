import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CircleCheck, ShoppingBasket } from "lucide-react";
import CartItem from "../components/CartItem.jsx";
import CartSummary from "../components/CartSummary.jsx";
import DeliveryOptions from "../components/DeliveryOptions.jsx";
import PromoCode from "../components/PromoCode.jsx";
import { useCart } from "../context/CartContext.jsx";
import { createCheckoutSession } from "../services/api.js";
import { PROMO_CODE, calculateTotals } from "../utils/pricing.js";

export default function Cart() {
  const { cart, clearCart } = useCart();
  const [searchParams] = useSearchParams();
  const status = searchParams.get("status");

  const [deliveryMethod, setDeliveryMethod] = useState("pickup");
  const [areaName, setAreaName] = useState("");
  const [promoApplied, setPromoApplied] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");

  useEffect(() => {
    if (status === "success") clearCart();
  }, [status, clearCart]);

  const totals = useMemo(
    () => calculateTotals({ cart, deliveryMethod, areaName, promoApplied }),
    [cart, deliveryMethod, areaName, promoApplied]
  );

  const canCheckout = deliveryMethod === "pickup" || areaName !== "";

  const handleMethodChange = (method) => {
    setDeliveryMethod(method);
    if (method === "pickup") setAreaName("");
  };

  const handleCheckout = async () => {
    setCheckoutError("");
    setIsRedirecting(true);

    try {
      const checkoutUrl = await createCheckoutSession({
        items: cart.map(({ id, qty }) => ({ id, qty })),
        deliveryMethod,
        area: deliveryMethod === "delivery" ? areaName : null,
        promoCode: promoApplied ? PROMO_CODE : null,
      });
      window.location.assign(checkoutUrl);
    } catch (err) {
      setCheckoutError(err.message);
      setIsRedirecting(false);
    }
  };

  if (status === "success") {
    return (
      <div className="container">
        <div className="state state--success" role="status">
          <CircleCheck size={40} aria-hidden="true" />
          <h1>Payment received</h1>
          <p>Thank you for your order. A receipt is on its way to your email.</p>
          <Link to="/" className="btn btn--primary">
            Keep shopping
          </Link>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="container">
        <div className="state">
          <ShoppingBasket size={40} aria-hidden="true" />
          <h1>Your cart is empty</h1>
          <p>Add a few products and they will show up here.</p>
          <Link to="/" className="btn btn--primary">
            Browse products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      {status === "cancelled" && (
        <p className="banner" role="status">
          Payment was cancelled. Your cart is unchanged, so you can try again when ready.
        </p>
      )}

      <div className="cart-layout">
        <section className="cart-items" aria-labelledby="cart-title">
          <div className="cart-items__head">
            <h1 id="cart-title">Your cart</h1>
            <button type="button" className="link-btn link-btn--danger" onClick={clearCart}>
              Clear cart
            </button>
          </div>

          <ul className="cart-list">
            {cart.map((item) => (
              <CartItem key={item.id} item={item} />
            ))}
          </ul>
        </section>

        <aside className="cart-side">
          <DeliveryOptions
            deliveryMethod={deliveryMethod}
            onMethodChange={handleMethodChange}
            areaName={areaName}
            onAreaChange={setAreaName}
          />
          <PromoCode applied={promoApplied} onApply={() => setPromoApplied(true)} />
          <CartSummary
            totals={totals}
            deliveryMethod={deliveryMethod}
            areaName={areaName}
            canCheckout={canCheckout}
            isRedirecting={isRedirecting}
            checkoutError={checkoutError}
            onCheckout={handleCheckout}
          />
        </aside>
      </div>
    </div>
  );
}
