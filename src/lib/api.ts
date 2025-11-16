import type {
  Product,
  CartItem,
  ApiResponse,
  LoginRequest,
  RegisterRequest,
  AuthResponse,
  User,
  ProductQueryParams,
} from "../types";
import { productImages } from "../assets/images/products";
import { encodeFilterValue, normalizeProduct } from "../types";

const API_BASE_URL = "http://localhost:8081/api";

class ApiClient {
  private getAuthToken(): string | null {
    return localStorage.getItem("auth_token");
  }

  private async request<T>(
    endpoint: string,
    options?: RequestInit
  ): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;

    const defaultOptions: RequestInit = {
      headers: {
        "Content-Type": "application/json",
      },
    };

    // Add auth token if available
    const token = this.getAuthToken();
    if (token) {
      defaultOptions.headers = {
        ...defaultOptions.headers,
        Authorization: `Bearer ${token}`,
      };
    }

    try {
      const response = await fetch(url, { ...defaultOptions, ...options });

      if (!response.ok) {
        if (response.status === 401) {
          localStorage.removeItem("auth_token");
          localStorage.removeItem("user_data");
          window.location.href = "/login";
        }

        const errorText = await response.text();
        console.error(`API Error ${response.status}:`, errorText);
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
      }

      return response.json();
    } catch (error) {
      console.error("Request failed:", error);
      throw error;
    }
  }

  private buildQueryString(params: Record<string, any>): string {
    const searchParams = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        if (Array.isArray(value)) {
          value.forEach((item) => searchParams.append(key, String(item)));
        } else {
          searchParams.append(key, String(value));
        }
      }
    });

    const queryString = searchParams.toString();
    return queryString ? `?${queryString}` : "";
  }

  // Authentication APIs
  async login(credentials: LoginRequest): Promise<ApiResponse<AuthResponse>> {
    return this.request("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    });
  }

  async register(
    userData: RegisterRequest
  ): Promise<ApiResponse<AuthResponse>> {
    return this.request("/auth/register", {
      method: "POST",
      body: JSON.stringify(userData),
    });
  }

  async logout(): Promise<ApiResponse<void>> {
    return this.request("/auth/logout", {
      method: "POST",
    });
  }

  async refreshToken(): Promise<ApiResponse<AuthResponse>> {
    return this.request("/auth/refresh", {
      method: "POST",
    });
  }

  async getProfile(): Promise<ApiResponse<User>> {
    return this.request("/auth/profile");
  }

  // Product APIs
  async getProducts(
    params?: ProductQueryParams
  ): Promise<ApiResponse<Product[]>> {
    const queryString = params ? this.buildQueryString(params) : "";
    const response = await this.request<ApiResponse<any[]>>(
      `/products${queryString}`
    );

    // Normalize products
    return {
      ...response,
      data: response.data.map(normalizeProduct),
    };
  }

  async getProduct(id: string): Promise<ApiResponse<Product>> {
    const response = await this.request<ApiResponse<any>>(`/products/${id}`);

    // Normalize product
    return {
      ...response,
      data: normalizeProduct(response.data),
    };
  }

  async getProductsByCategory(
    category: string,
    params?: Omit<ProductQueryParams, "category">
  ): Promise<ApiResponse<Product[]>> {
    const encodedCategory = encodeFilterValue(category);
    const queryString = params ? this.buildQueryString(params) : "";
    const response = await this.request<ApiResponse<any[]>>(
      `/products/category/${encodedCategory}${queryString}`
    );

    // Normalize products
    return {
      ...response,
      data: response.data.map(normalizeProduct),
    };
  }

  async searchProducts(
    query: string,
    params?: Omit<ProductQueryParams, "search">
  ): Promise<ApiResponse<Product[]>> {
    const encodedQuery = encodeURIComponent(query);
    const allParams = { ...params, q: encodedQuery };
    const queryString = this.buildQueryString(allParams);
    const response = await this.request<ApiResponse<any[]>>(
      `/products/search${queryString}`
    );

    // Normalize products
    return {
      ...response,
      data: response.data.map(normalizeProduct),
    };
  }

  // Cart APIs
  async getCartItems(): Promise<ApiResponse<CartItem[]>> {
    return this.request("/cart");
  }

  async addToCart(
    productId: string,
    quantity: number,
    options?: {
      size?: string;
      color?: string;
      fabric?: string;
    }
  ): Promise<ApiResponse<CartItem>> {
    return this.request("/cart", {
      method: "POST",
      body: JSON.stringify({
        productId: parseInt(productId),
        quantity,
        selectedSize: options?.size,
        selectedColor: options?.color,
        selectedFabric: options?.fabric,
      }),
    });
  }

  async updateCartItem(
    itemId: string,
    quantity: number
  ): Promise<ApiResponse<CartItem>> {
    return this.request(`/cart/${itemId}`, {
      method: "PUT",
      body: JSON.stringify({ quantity }),
    });
  }

  async removeFromCart(itemId: string): Promise<ApiResponse<void>> {
    return this.request(`/cart/${itemId}`, {
      method: "DELETE",
    });
  }

  // Wishlist APIs
  async getWishlistItems(): Promise<ApiResponse<any[]>> {
    return this.request("/wishlist");
  }

  async addToWishlist(productId: string): Promise<ApiResponse<any>> {
    return this.request(`/wishlist/${productId}`, {
      method: "POST",
    });
  }

  async removeFromWishlist(productId: string): Promise<ApiResponse<void>> {
    return this.request(`/wishlist/${productId}`, {
      method: "DELETE",
    });
  }

  async checkWishlistStatus(
    productId: string
  ): Promise<ApiResponse<{ isInWishlist: boolean }>> {
    return this.request(`/wishlist/check/${productId}`);
  }

  async clearWishlist(): Promise<ApiResponse<void>> {
    return this.request("/wishlist", {
      method: "DELETE",
    });
  }
}

export const apiClient = new ApiClient();

// Helper functions for local development
export const mockProducts: Product[] = [
  {
    id: "1",
    name: "Floral Short Kurti",
    description:
      "Beautiful floral printed short kurti perfect for casual wear. Made from premium cotton with intricate floral patterns.",
    price: 1299,
    originalPrice: 1599,
    discount: 19,
    images: [
      "https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=600",
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600",
    ],
    category: "Short Kurtis",
    tags: ["floral", "casual", "cotton"],
    sizes: ["S", "M", "L", "XL"],
    colors: ["Blue", "Pink", "White"],
    fabrics: ["Cotton", "Cotton Blend"],
    fabric: "Cotton",
    stock: 50,
    variants: {
      sizes: ["S", "M", "L", "XL"],
      colors: ["Blue", "Pink", "White"],
      fabrics: ["Cotton", "Cotton Blend"],
    },
    inStock: true,
    active: true,
    featured: true,
    isNewArrival: true,
    newArrival: true,
    badge: "New",
  },
  {
    id: "2",
    name: "Elegant Halter Kurti",
    description:
      "Stylish halter neck kurti for modern women. Perfect for parties and special occasions.",
    price: 1599,
    originalPrice: 1999,
    discount: 20,
    images: [
      "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=600",
      "https://images.unsplash.com/photo-1614252369475-531eba835eb1?w=600",
    ],
    category: "Halter Short Kurtis",
    tags: ["halter", "modern", "party"],
    sizes: ["S", "M", "L", "XL"],
    colors: ["Black", "Red", "Navy"],
    fabrics: ["Polyester", "Rayon"],
    fabric: "Polyester",
    stock: 30,
    variants: {
      sizes: ["S", "M", "L", "XL"],
      colors: ["Black", "Red", "Navy"],
      fabrics: ["Polyester", "Rayon"],
    },
    inStock: true,
    active: true,
    isBestSeller: true,
    bestSeller: true,
  },
  {
    id: "3",
    name: "Indo-Western Fusion Top",
    description:
      "Contemporary Indo-Western top combining traditional and modern elements.",
    price: 1799,
    originalPrice: 2199,
    discount: 18,
    images: [
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600",
      "https://images.unsplash.com/photo-1583391733981-5badee2e49e1?w=600",
    ],
    category: "Indo-Western",
    tags: ["fusion", "contemporary", "trendy"],
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: ["Maroon", "Teal", "Gold"],
    fabrics: ["Silk Blend", "Georgette"],
    fabric: "Silk Blend",
    stock: 40,
    variants: {
      sizes: ["S", "M", "L", "XL", "XXL"],
      colors: ["Maroon", "Teal", "Gold"],
      fabrics: ["Silk Blend", "Georgette"],
    },
    inStock: true,
    active: true,
    isFestive: true,
    festive: true,
    badge: "Trending",
  },
  {
    id: "4",
    name: "Embroidered Short Kurti",
    description:
      "Elegant embroidered kurti with traditional motifs. Perfect for festive occasions.",
    price: 2299,
    originalPrice: 2699,
    discount: 15,
    images: [
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600",
      "https://images.unsplash.com/photo-1583391733945-33e8e02f1113?w=600",
    ],
    category: "Short Kurtis",
    tags: ["embroidered", "festive", "traditional"],
    sizes: ["S", "M", "L", "XL"],
    colors: ["Cream", "Royal Blue", "Burgundy"],
    fabrics: ["Silk", "Cotton Silk"],
    fabric: "Silk",
    stock: 25,
    variants: {
      sizes: ["S", "M", "L", "XL"],
      colors: ["Cream", "Royal Blue", "Burgundy"],
      fabrics: ["Silk", "Cotton Silk"],
    },
    inStock: true,
    active: true,
    isFestive: true,
    festive: true,
    featured: true,
    badge: "Festive",
  },
  {
    id: "5",
    name: "Casual Cotton Kurti",
    description:
      "Comfortable cotton kurti for everyday wear. Soft, breathable, and stylish.",
    price: 999,
    originalPrice: 1299,
    discount: 23,
    images: [
      "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=600",
      "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=600",
    ],
    category: "Short Kurtis",
    tags: ["casual", "comfortable", "everyday"],
    sizes: ["S", "M", "L", "XL"],
    colors: ["White", "Light Blue", "Mint Green"],
    fabrics: ["Cotton", "Organic Cotton"],
    fabric: "Cotton",
    stock: 60,
    variants: {
      sizes: ["S", "M", "L", "XL"],
      colors: ["White", "Light Blue", "Mint Green"],
      fabrics: ["Cotton", "Organic Cotton"],
    },
    inStock: true,
    active: true,
    isNewArrival: true,
    newArrival: true,
  },
  {
    id: "6",
    name: "Boho Chic Halter Top",
    description:
      "Trendy boho-style halter top with unique patterns and comfortable fit.",
    price: 1199,
    originalPrice: 1199,
    discount: 0,
    images: [
      "https://images.unsplash.com/photo-1614252369475-531eba835eb1?w=600",
      "https://images.unsplash.com/photo-1583391733945-33e8e02f1113?w=600",
    ],
    category: "Halter Short Kurtis",
    tags: ["boho", "trendy", "casual"],
    sizes: ["S", "M", "L"],
    colors: ["Beige", "Brown", "Olive"],
    fabrics: ["Cotton", "Linen"],
    fabric: "Cotton",
    stock: 35,
    variants: {
      sizes: ["S", "M", "L"],
      colors: ["Beige", "Brown", "Olive"],
      fabrics: ["Cotton", "Linen"],
    },
    inStock: true,
    active: true,
  },
  {
    id: "8",
    name: "Embellished Clutch Bag",
    description:
      "Elegant clutch bag with traditional embellishments, perfect for special occasions.",
    price: 899,
    originalPrice: 1199,
    discount: 25,
    images: [productImages.accessories.clutch8],
    category: "Accessories",
    tags: ["clutch", "embellished", "party"],
    sizes: ["One Size"],
    colors: ["Gold", "Silver", "Rose Gold"],
    fabrics: ["Silk", "Velvet"],
    fabric: "Silk",
    stock: 20,
    variants: {
      sizes: ["One Size"],
      colors: ["Gold", "Silver", "Rose Gold"],
      fabrics: ["Silk", "Velvet"],
    },
    inStock: true,
    active: true,
    isFestive: true,
    festive: true,
  },
];

export const getMockProducts = (): Promise<ApiResponse<Product[]>> => {
  return Promise.resolve({
    data: mockProducts,
    message: "Products fetched successfully",
    success: true,
  });
};
