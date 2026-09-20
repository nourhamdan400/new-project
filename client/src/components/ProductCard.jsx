import { useEffect, useState } from "react";
import { Check, ShoppingBag, Star } from "lucide-react";
import { useCart } from "../context/CartContext.jsx";
import { formatCategory } from "../utils/format.js";

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (!justAdded) return;
    const timer = setTimeout(() => setJustAdded(false), 1200);
    return () => clearTimeout(timer);
  }, [justAdded]);

  const handleAdd = () => {
    addToCart(product);
    setJustAdded(true);
  };

  return (
    <article className="product-card">
      <div className="product-card__media">
        <img src={product.thumbnail} alt={product.title} loading="lazy" />
      </div>

      <div className="product-card__body">
        <p className="product-card__category">{formatCategory(product.category)}</p>
        <h3 className="product-card__title">{product.title}</h3>

        <div className="product-card__meta">
          <span className="price">${product.price.toFixed(2)}</span>
          <span className="rating" aria-label={`Rated ${product.rating} out of 5`}>
            <Star size={15} fill="currentColor" aria-hidden="true" />
            {product.rating.toFixed(1)}
          </span>
        </div>

        <button
          type="button"
          className={`btn ${justAdded ? "btn--done" : "btn--primary"}`}
          onClick={handleAdd}
        >
          {justAdded ? (
            <>
              <Check size={18} aria-hidden="true" /> Added
            </>
          ) : (
            <>
              <ShoppingBag size={18} aria-hidden="true" /> Add to cart
            </>
          )}
        </button>
      </div>
    </article>
  );
}
