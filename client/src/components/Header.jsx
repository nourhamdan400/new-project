import { Link, NavLink } from "react-router-dom";
import { ShoppingBag } from "lucide-react";
import { useCart } from "../context/CartContext.jsx";

export default function Header() {
  const { itemCount } = useCart();

  return (
    <header className="header">
      <div className="header__inner">
        <Link to="/" className="brand">
          Suq
        </Link>

        <nav className="nav" aria-label="Main">
          <NavLink to="/" end className="nav__link">
            Home
          </NavLink>
          <NavLink to="/cart" className="nav__link nav__cart">
            <ShoppingBag size={20} aria-hidden="true" />
            <span>Cart</span>
            {itemCount > 0 && (
              <span className="badge" aria-label={`${itemCount} items in cart`}>
                {itemCount}
              </span>
            )}
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
