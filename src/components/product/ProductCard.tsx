import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Heart, ShoppingCart } from "lucide-react";
import { Button } from "../ui/button";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import { useAuth } from "../../context/AuthContext";
import type { Product } from "../../types";
import { toast } from "sonner";

interface ProductCardProps {
  product: Product;
}

export const ProductCard = ({ product }: ProductCardProps) => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const {
    state: wishlistState,
    addToWishlist,
    removeFromWishlist,
  } = useWishlist();
  const { state: authState } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  const isInWishlist = wishlistState.items.some(
    (item) => item.productId.toString() === product.id.toString()
  );

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();

    if (!authState.isAuthenticated) {
      navigate("/login", {
        state: { from: { pathname: `/product/${product.id}` } },
      });
      toast.info("Please sign in to add items to cart");
      return;
    }

    setIsLoading(true);
    try {
      await addToCart(product, 1, product.sizes?.[0] || "M");
      toast.success("Added to cart");
    } catch (error) {
      toast.error("Failed to add to cart");
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();

    if (!authState.isAuthenticated) {
      navigate("/login", {
        state: { from: { pathname: `/product/${product.id}` } },
      });
      toast.info("Please sign in to add items to wishlist");
      return;
    }

    setIsLoading(true);
    try {
      if (isInWishlist) {
        await removeFromWishlist(product.id.toString());
        toast.success("Removed from wishlist");
      } else {
        await addToWishlist(product);
        toast.success("Added to wishlist");
      }
    } catch (error) {
      toast.error("Failed to update wishlist");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Link
      to={`/product/${product.id}`}
      className="group bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow"
    >
      <div className="relative aspect-square overflow-hidden bg-gray-200">
        <img
          src={product.imageUrl || product.images?.[0]}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {product.discount > 0 && (
          <div className="absolute top-2 left-2 bg-red-500 text-white px-2 py-1 rounded text-sm font-semibold">
            {product.discount}% OFF
          </div>
        )}
        <button
          onClick={handleToggleWishlist}
          disabled={isLoading}
          className="absolute top-2 right-2 p-2 bg-white rounded-full shadow-md hover:bg-gray-100 transition-colors disabled:opacity-50"
        >
          <Heart
            className={`h-5 w-5 ${
              isInWishlist ? "fill-pink-600 text-pink-600" : "text-gray-600"
            }`}
          />
        </button>
      </div>

      <div className="p-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
          {product.name}
        </h3>
        <p className="text-sm text-gray-600 mb-3">{product.category}</p>

        <div className="flex items-center justify-between mb-3">
          <div>
            <span className="text-xl font-bold text-gray-900">
              ₹{product.price.toLocaleString()}
            </span>
            {product.discount > 0 && product.originalPrice && (
              <span className="ml-2 text-sm text-gray-500 line-through">
                ₹{product.originalPrice.toLocaleString()}
              </span>
            )}
          </div>
        </div>

        <Button
          onClick={handleAddToCart}
          disabled={isLoading || !product.inStock}
          className="w-full bg-pink-600 hover:bg-pink-700 text-white"
          size="sm"
        >
          {!product.inStock ? (
            "Out of Stock"
          ) : isLoading ? (
            "Adding..."
          ) : (
            <>
              <ShoppingCart className="h-4 w-4 mr-2" />
              Add to Cart
            </>
          )}
        </Button>
      </div>
    </Link>
  );
};
