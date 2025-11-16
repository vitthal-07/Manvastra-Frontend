import { createContext, useContext, useReducer, type ReactNode } from "react";
import { toast } from "sonner";
import type { CartItem, Product } from "../types";

interface CartState {
  items: CartItem[];
  isLoading: boolean;
  total: number;
}

interface CartContextType {
  state: CartState;
  addToCart: (
    product: Product,
    quantity?: number,
    size?: string,
    color?: string,
    fabric?: string
  ) => void;
  removeFromCart: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  getCartItemsCount: () => number;
}

type CartAction =
  | { type: "ADD_ITEM"; payload: CartItem }
  | { type: "REMOVE_ITEM"; payload: string }
  | { type: "UPDATE_QUANTITY"; payload: { itemId: string; quantity: number } }
  | { type: "CLEAR_CART" }
  | { type: "SET_LOADING"; payload: boolean };

const CartContext = createContext<CartContextType | undefined>(undefined);

const cartReducer = (state: CartState, action: CartAction): CartState => {
  switch (action.type) {
    case "ADD_ITEM": {
      const existingItemIndex = state.items.findIndex(
        (item) =>
          item.productId.toString() === action.payload.productId.toString() &&
          item.selectedSize === action.payload.selectedSize &&
          item.selectedColor === action.payload.selectedColor &&
          item.selectedFabric === action.payload.selectedFabric
      );

      let newItems: CartItem[];
      if (existingItemIndex !== -1) {
        newItems = state.items.map((item, index) =>
          index === existingItemIndex
            ? { ...item, quantity: item.quantity + action.payload.quantity }
            : item
        );
      } else {
        newItems = [...state.items, action.payload];
      }

      const total = newItems.reduce(
        (sum, item) => sum + item.product.price * item.quantity,
        0
      );
      return { ...state, items: newItems, total };
    }

    case "REMOVE_ITEM": {
      const newItems = state.items.filter((item) => item.id !== action.payload);
      const total = newItems.reduce(
        (sum, item) => sum + item.product.price * item.quantity,
        0
      );
      return { ...state, items: newItems, total };
    }

    case "UPDATE_QUANTITY": {
      const newItems = state.items
        .map((item) =>
          item.id === action.payload.itemId
            ? { ...item, quantity: action.payload.quantity }
            : item
        )
        .filter((item) => item.quantity > 0);

      const total = newItems.reduce(
        (sum, item) => sum + item.product.price * item.quantity,
        0
      );
      return { ...state, items: newItems, total };
    }

    case "CLEAR_CART":
      return { ...state, items: [], total: 0 };

    case "SET_LOADING":
      return { ...state, isLoading: action.payload };

    default:
      return state;
  }
};

const initialState: CartState = {
  items: [],
  isLoading: false,
  total: 0,
};

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(cartReducer, initialState);

  const addToCart = (
    product: Product,
    quantity = 1,
    size?: string,
    color?: string,
    fabric?: string
  ) => {
    const cartItem: CartItem = {
      id: `${product.id}-${size}-${color}-${fabric}-${Date.now()}`,
      productId: product.id,
      product,
      quantity,
      selectedSize: size,
      selectedColor: color,
      selectedFabric: fabric,
    };

    dispatch({ type: "ADD_ITEM", payload: cartItem });

    // Show success toast
    toast.success(`${product.name} added to cart!`, {
      description: `Quantity: ${quantity}${size ? ` • Size: ${size}` : ""}${
        color ? ` • Color: ${color}` : ""
      }`,
    });
  };

  const removeFromCart = (itemId: string) => {
    const item = state.items.find((item) => item.id === itemId);
    dispatch({ type: "REMOVE_ITEM", payload: itemId });

    if (item) {
      toast.success(`${item.product.name} removed from cart`);
    }
  };

  const updateQuantity = (itemId: string, quantity: number) => {
    const item = state.items.find((item) => item.id === itemId);
    dispatch({ type: "UPDATE_QUANTITY", payload: { itemId, quantity } });

    if (item && quantity > 0) {
      toast.success(`Updated quantity for ${item.product.name}`);
    }
  };

  const clearCart = () => {
    const itemCount = state.items.length;
    dispatch({ type: "CLEAR_CART" });

    if (itemCount > 0) {
      toast.success(`Cart cleared (${itemCount} items removed)`);
    }
  };

  const getCartItemsCount = () => {
    return state.items.reduce((count, item) => count + item.quantity, 0);
  };

  const value: CartContextType = {
    state,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getCartItemsCount,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
};
