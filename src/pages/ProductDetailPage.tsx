import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  Heart,
  ShoppingCart,
  Star,
  Minus,
  Plus,
  ChevronLeft,
} from "lucide-react";
import { Button } from "../components/ui/button";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { apiClient, mockProducts } from "../lib/api";
import { productImages } from "../assets/images/products";
import type { Product } from "../types";
import { useAuth } from "../context/AuthContext";
import { toast } from "sonner";

export const ProductDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedFabric, setSelectedFabric] = useState("");
  const [quantity, setQuantity] = useState(1);

  const { addToCart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const { authState } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProduct = async () => {
      if (!id) return;

      setIsLoading(true);
      try {
        let foundProduct: Product | null = null;

        try {
          const response = await apiClient.getProduct(id);
          if (response.success) {
            foundProduct = response.data;
          }
        } catch {
          // Fallback to mock data
          foundProduct = mockProducts.find((p) => p.id === id) || null;
        }

        if (foundProduct) {
          setProduct(foundProduct);
          // Safe access to variants with fallbacks
          setSelectedSize(
            foundProduct.variants?.sizes?.[0] || foundProduct.sizes?.[0] || ""
          );
          setSelectedColor(
            foundProduct.variants?.colors?.[0] || foundProduct.colors?.[0] || ""
          );
          setSelectedFabric(
            foundProduct.variants?.fabrics?.[0] ||
              foundProduct.fabrics?.[0] ||
              ""
          );
        }
      } catch (error) {
        console.error("Failed to fetch product:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    if (!product) return;

    if (!authState.isAuthenticated) {
      navigate("/login", {
        state: { from: { pathname: `/product/${product.id}` } },
      });
      toast.info("Please sign in to add items to cart");
      return;
    }

    addToCart(product, quantity, selectedSize, selectedColor, selectedFabric);
    toast.success("Added to cart");
  };

  const handleWishlistToggle = () => {
    if (!product) return;

    if (!authState.isAuthenticated) {
      navigate("/login", {
        state: { from: { pathname: `/product/${product.id}` } },
      });
      toast.info("Please sign in to add items to wishlist");
      return;
    }

    if (isInWishlist(product.id.toString())) {
      removeFromWishlist(product.id.toString());
      toast.success("Removed from wishlist");
    } else {
      addToWishlist(product);
      toast.success("Added to wishlist");
    }
  };

  const discount =
    product && product.originalPrice
      ? Math.round(
          ((product.originalPrice - product.price) / product.originalPrice) *
            100
        )
      : 0;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading product...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500 text-lg mb-4">Product not found</p>
          <Link to="/shop">
            <Button>Back to Shop</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <nav className="mb-6">
          <Link
            to="/shop"
            className="flex items-center text-gray-600 hover:text-pink-600 mb-4"
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            Back to Shop
          </Link>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Product Images */}
          <div className="space-y-4">
            <div className="aspect-square overflow-hidden rounded-lg bg-gray-100">
              <img
                src={
                  product.images[selectedImage] ||
                  productImages.placeholders.kurti
                }
                alt={product.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = productImages.placeholders.kurti;
                }}
              />
            </div>

            {product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {product.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`aspect-square overflow-hidden rounded border-2 ${
                      selectedImage === index
                        ? "border-pink-600"
                        : "border-gray-200"
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${product.name} ${index + 1}`}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = productImages.placeholders.kurti;
                      }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {product.name}
              </h1>
              <p className="text-gray-600">{product.category}</p>

              {/* Rating */}
              <div className="flex items-center mt-2">
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${
                        i < 4 ? "text-yellow-400 fill-current" : "text-gray-300"
                      }`}
                    />
                  ))}
                </div>
                <span className="ml-2 text-sm text-gray-600">
                  (128 reviews)
                </span>
              </div>
            </div>

            {/* Price */}
            <div className="flex items-center space-x-3">
              <span className="text-3xl font-bold text-gray-900">
                ₹{product.price.toLocaleString()}
              </span>
              {product.discount > 0 && (
                <>
                  <span className="text-xl text-gray-500 line-through">
                    ₹{product.originalPrice?.toLocaleString()}
                  </span>
                  <span className="bg-red-500 text-white px-2 py-1 rounded text-sm">
                    {product.discount}% OFF
                  </span>
                </>
              )}
            </div>

            {/* Description */}
            <div>
              <h3 className="font-semibold text-lg mb-2">Description</h3>
              <p className="text-gray-600 leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Size Selection */}
            {(product.variants?.sizes || product.sizes)?.length > 0 && (
              <div>
                <h3 className="font-semibold text-lg mb-3">Size</h3>
                <div className="flex flex-wrap gap-2">
                  {(product.variants?.sizes || product.sizes || []).map(
                    (size) => (
                      <button
                        key={size}
                        onClick={() => setSelectedSize(size)}
                        className={`px-4 py-2 border rounded-md ${
                          selectedSize === size
                            ? "border-pink-600 bg-pink-50 text-pink-600"
                            : "border-gray-300 hover:border-gray-400"
                        }`}
                      >
                        {size}
                      </button>
                    )
                  )}
                </div>
              </div>
            )}

            {/* Color Selection */}
            {(product.variants?.colors || product.colors)?.length > 0 && (
              <div>
                <h3 className="font-semibold text-lg mb-3">Color</h3>
                <div className="flex flex-wrap gap-2">
                  {(product.variants?.colors || product.colors || []).map(
                    (color) => (
                      <button
                        key={color}
                        onClick={() => setSelectedColor(color)}
                        className={`px-4 py-2 border rounded-md ${
                          selectedColor === color
                            ? "border-pink-600 bg-pink-50 text-pink-600"
                            : "border-gray-300 hover:border-gray-400"
                        }`}
                      >
                        {color}
                      </button>
                    )
                  )}
                </div>
              </div>
            )}

            {/* Fabric Selection */}
            {(product.variants?.fabrics || product.fabrics)?.length > 0 && (
              <div>
                <h3 className="font-semibold text-lg mb-3">Fabric</h3>
                <div className="flex flex-wrap gap-2">
                  {(product.variants?.fabrics || product.fabrics || []).map(
                    (fabric) => (
                      <button
                        key={fabric}
                        onClick={() => setSelectedFabric(fabric)}
                        className={`px-4 py-2 border rounded-md ${
                          selectedFabric === fabric
                            ? "border-pink-600 bg-pink-50 text-pink-600"
                            : "border-gray-300 hover:border-gray-400"
                        }`}
                      >
                        {fabric}
                      </button>
                    )
                  )}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div>
              <h3 className="font-semibold text-lg mb-3">Quantity</h3>
              <div className="flex items-center space-x-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1}
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <span className="font-medium text-lg px-4">{quantity}</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setQuantity(quantity + 1)}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-4">
              <Button
                onClick={handleAddToCart}
                className="flex-1 bg-pink-600 hover:bg-pink-700 text-white"
                disabled={!product.inStock}
              >
                <ShoppingCart className="h-5 w-5 mr-2" />
                {product.inStock ? "Add to Cart" : "Out of Stock"}
              </Button>

              <Button
                variant="outline"
                onClick={handleWishlistToggle}
                className="px-6"
              >
                <Heart
                  className={`h-5 w-5 ${
                    isInWishlist(product.id.toString())
                      ? "fill-red-500 text-red-500"
                      : ""
                  }`}
                />
              </Button>
            </div>

            {/* Product Tags */}
            {product.tags.length > 0 && (
              <div>
                <h3 className="font-semibold text-lg mb-3">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {product.tags.map((tag) => (
                    <span
                      key={tag}
                      className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
