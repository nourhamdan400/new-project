import { Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "../context/CartContext.jsx";
import { formatCents, toCents } from "../utils/pricing.js";

export default function CartItem({ item }) {
  const { increaseQty, decreaseQty, removeFromCart } = useCart();
  const lineTotal = toCents(item.price) * item.qty;

  return (
    <li className="cart-item">
      <img className="cart-item__image" src={item.thumbnail} alt="" />

      <div className="cart-item__info">
        <h3 className="cart-item__title">{item.title}</h3>
        <p className="cart-item__price">{formatCents(toCents(item.price))} each</p>

        <div className="qty" role="group" aria-label={`Quantity for ${item.title}`}>
          <button
            type="button"
            className="qty__btn"
            onClick={() => decreaseQty(item.id)}
            disabled={item.qty === 1}
            aria-label="Decrease quantity"
          >
            <Minus size={16} aria-hidden="true" />
          </button>
          <span className="qty__value" aria-live="polite">
            {item.qty}
          </span>
          <button
            type="button"
            className="qty__btn"
            onClick={() => increaseQty(item.id)}
            aria-label="Increase quantity"
          >
            <Plus size={16} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="cart-item__side">
        <p className="cart-item__total">{formatCents(lineTotal)}</p>
        <button
          type="button"
          className="link-btn link-btn--danger"
          onClick={() => removeFromCart(item.id)}
        >
          <Trash2 size={16} aria-hidden="true" /> Remove
        </button>
      </div>
    </li>
  );
}
