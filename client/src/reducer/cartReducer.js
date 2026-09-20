export const ADD_TO_CART = "ADD_TO_CART";
export const REMOVE_FROM_CART = "REMOVE_FROM_CART";
export const INCREASE_QTY = "INCREASE_QTY";
export const DECREASE_QTY = "DECREASE_QTY";
export const CLEAR_CART = "CLEAR_CART";

const MAX_QTY = 99;

export function cartReducer(state, action) {
  switch (action.type) {
    case ADD_TO_CART: {
      const product = action.payload;
      const existingItem = state.find((item) => item.id === product.id);

      if (existingItem) {
        return state.map((item) =>
          item.id === product.id
            ? { ...item, qty: Math.min(item.qty + 1, MAX_QTY) }
            : item
        );
      }

      return [
        ...state,
        {
          id: product.id,
          title: product.title,
          price: product.price,
          thumbnail: product.thumbnail,
          qty: 1,
        },
      ];
    }

    case REMOVE_FROM_CART:
      return state.filter((item) => item.id !== action.payload);

    case INCREASE_QTY:
      return state.map((item) =>
        item.id === action.payload
          ? { ...item, qty: Math.min(item.qty + 1, MAX_QTY) }
          : item
      );

    case DECREASE_QTY:
      return state.map((item) =>
        item.id === action.payload
          ? { ...item, qty: Math.max(item.qty - 1, 1) }
          : item
      );

    case CLEAR_CART:
      return [];

    default:
      return state;
  }
}
