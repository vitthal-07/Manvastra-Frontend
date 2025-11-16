export interface Product {
  id: string | number;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  discount?: number; // Calculated discount percentage
  images: string[];
  category: string;
  subcategory?: string;
  brand?: string;
  fabric?: string;
  care?: string;
  tags: string[];
  // Support both structures
  variants?: {
    sizes: string[];
    colors: string[];
    fabrics: string[];
  };
  imageUrl?: string; // For backward compatibility
  // Direct fields from backend
  sizes?: string[];
  colors?: string[];
  fabrics?: string[];
  stock?: number;
  inStock: boolean;
  active?: boolean;
  featured?: boolean;
  isNewArrival?: boolean;
  newArrival?: boolean;
  isBestSeller?: boolean;
  bestSeller?: boolean;
  isFestive?: boolean;
  festive?: boolean;
  badge?: string;
  createdAt?: any;
  updatedAt?: any;
}

// Helper function to normalize product data from backend
export const normalizeProduct = (product: any): Product => {
  // Calculate discount if not provided
  const discount =
    product.originalPrice && product.price
      ? Math.round(
          ((product.originalPrice - product.price) / product.originalPrice) *
            100
        )
      : 0;

  return {
    ...product,
    id: product.id?.toString() || product.id,
    discount,
    imageUrl: product.images?.[0] || product.imageUrl,
    inStock: product.stock > 0,
    isNewArrival: product.newArrival || product.isNewArrival || false,
    isBestSeller: product.bestSeller || product.isBestSeller || false,
    isFestive: product.festive || product.isFestive || false,
    variants: product.variants || {
      sizes: product.sizes || [],
      colors: product.colors || [],
      fabrics: product.fabrics || [],
    },
  };
};

export interface CartItem {
  id: string;
  productId: string;
  product: Product;
  quantity: number;
  selectedSize?: string;
  selectedColor?: string;
  selectedFabric?: string;
}

export interface WishlistItem {
  id: string;
  productId: string | number;
  product: Product;
  addedAt?: Date | string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  addresses: Address[];
}

export interface Address {
  id: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

export interface FilterOptions {
  priceRange: [number, number];
  sizes: string[];
  colors: string[];
  fabrics: string[];
  styles: string[];
  category?: string;
}

export interface ProductQueryParams {
  category?: string;
  search?: string;
  filter?: string;
  minPrice?: number;
  maxPrice?: number;
  sizes?: string[];
  colors?: string[];
  fabrics?: string[];
  sortBy?: string;
  page?: number;
  limit?: number;
}

export interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
}

export const CATEGORIES = [
  "Short Kurtis",
  "Halter Short Kurtis",
  "Indo-Western",
  "Accessories",
] as const;

export type Category = (typeof CATEGORIES)[number];

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  phone?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  refreshToken?: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// Utility functions for filter query parameters
export const encodeFilterValue = (value: string): string => {
  return value.toLowerCase().replace(/\s+/g, "-");
};

export const decodeFilterValue = (encoded: string): string => {
  return encoded
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};
