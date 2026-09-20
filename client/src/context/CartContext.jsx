import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from "react";
import {
  ADD_TO_CART,
  CLEAR_CART,
  DECREASE_QTY,
  INCREASE_QTY,
  REMOVE_FROM_CART,
  cartReducer,
} from "../reducer/cartReducer.js";

const STORAGE_KEY = "suq-cart";

const CartContext = createContext(null);

function loadSavedCart() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [cart, dispatch] = useReducer(cartReducer, [], loadSavedCart);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  }, [cart]);

  const addToCart = useCallback(
    (product) => dispatch({ type: ADD_TO_CART, payload: product }),
    []
  );
  const removeFromCart = useCallback(
    (id) => dispatch({ type: REMOVE_FROM_CART, payload: id }),
    []
  );
  const increaseQty = useCallback(
    (id) => dispatch({ type: INCREASE_QTY, payload: id }),
    []
  );
  const decreaseQty = useCallback(
    (id) => dispatch({ type: DECREASE_QTY, payload: id }),
    []
  );
  const clearCart = useCallback(() => dispatch({ type: CLEAR_CART }), []);

  const itemCount = cart.reduce((count, item) => count + item.qty, 0);

  const value = useMemo(
    () => ({
      cart,
      itemCount,
      addToCart,
      removeFromCart,
      increaseQty,
      decreaseQty,
      clearCart,
    }),
    [cart, itemCount, addToCart, removeFromCart, increaseQty, decreaseQty, clearCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }
  return context;
}
