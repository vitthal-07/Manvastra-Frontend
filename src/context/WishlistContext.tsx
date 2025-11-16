import { createContext, useContext, useReducer, type ReactNode } from "react";
import { toast } from "sonner";
import type { WishlistItem, Product } from "../types";

interface WishlistState {
  items: WishlistItem[];
  isLoading: boolean;
}

interface WishlistContextType {
  state: WishlistState;
  addToWishlist: (product: Product) => void;
  removeFromWishlist: (productId: string) => void;
  clearWishlist: () => void;
  isInWishlist: (productId: string) => boolean;
}

type WishlistAction =
  | { type: "ADD_ITEM"; payload: WishlistItem }
  | { type: "REMOVE_ITEM"; payload: string }
  | { type: "CLEAR_WISHLIST" }
  | { type: "SET_LOADING"; payload: boolean };

const WishlistContext = createContext<WishlistContextType | undefined>(
  undefined
);

const wishlistReducer = (
  state: WishlistState,
  action: WishlistAction
): WishlistState => {
  switch (action.type) {
    case "ADD_ITEM": {
      const existingItem = state.items.find(
        (item) => item.productId === action.payload.productId
      );
      if (existingItem) {
        return state;
      }
      return { ...state, items: [...state.items, action.payload] };
    }

    case "REMOVE_ITEM":
      return {
        ...state,
        items: state.items.filter((item) => item.productId !== action.payload),
      };

    case "CLEAR_WISHLIST":
      return { ...state, items: [] };

    case "SET_LOADING":
      return { ...state, isLoading: action.payload };

    default:
      return state;
  }
};

const initialState: WishlistState = {
  items: [],
  isLoading: false,
};

export const WishlistProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(wishlistReducer, initialState);

  const addToWishlist = (product: Product) => {
    const wishlistItem: WishlistItem = {
      id: `wishlist-${product.id}-${Date.now()}`,
      productId: product.id,
      product,
      addedAt: new Date(),
    };

    dispatch({ type: "ADD_ITEM", payload: wishlistItem });
    toast.success(`${product.name} added to wishlist!`);
  };

  const removeFromWishlist = (productId: string) => {
    const item = state.items.find(
      (item) => item.productId.toString() === productId
    );
    dispatch({ type: "REMOVE_ITEM", payload: productId });

    if (item) {
      toast.success(`${item.product.name} removed from wishlist`);
    }
  };

  const clearWishlist = () => {
    const itemCount = state.items.length;
    dispatch({ type: "CLEAR_WISHLIST" });

    if (itemCount > 0) {
      toast.success(`Wishlist cleared (${itemCount} items removed)`);
    }
  };

  const isInWishlist = (productId: string) => {
    return state.items.some((item) => item.productId.toString() === productId);
  };

  const value: WishlistContextType = {
    state,
    addToWishlist,
    removeFromWishlist,
    clearWishlist,
    isInWishlist,
  };

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (context === undefined) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }
  return context;
};
