import { Link } from "react-router-dom";
import { Heart, ShoppingCart, Trash2 } from "lucide-react";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { useWishlist } from "../context/WishlistContext";
import { useCart } from "../context/CartContext";

export const WishlistPage = () => {
  const {
    state: wishlistState,
    removeFromWishlist,
    clearWishlist,
  } = useWishlist();
  const { addToCart } = useCart();

  const handleAddToCart = (productId: string) => {
    const item = wishlistState.items.find(
      (item) => item.productId === productId
    );
    if (item) {
      addToCart(item.product);
      removeFromWishlist(productId);
    }
  };

  if (wishlistState.items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Heart className="mx-auto h-16 w-16 text-gray-400 mb-4" />
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">
            Your wishlist is empty
          </h2>
          <p className="text-gray-600 mb-6">
            Save items you love to buy them later
          </p>
          <Link to="/shop">
            <Button className="bg-pink-600 hover:bg-pink-700">
              Start Shopping
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">My Wishlist</h1>
          <Button
            variant="outline"
            onClick={clearWishlist}
            className="text-red-600 hover:text-red-700"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Clear Wishlist
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {wishlistState.items.map((item) => (
            <Card
              key={item.id}
              className="group hover:shadow-lg transition-shadow overflow-hidden"
            >
              <div className="relative">
                <Link to={`/product/${item.product.id}`}>
                  <div className="aspect-square overflow-hidden">
                    <img
                      src={item.product.images[0] || "/placeholder-kurti.jpg"}
                      alt={item.product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                </Link>

                {/* Remove from Wishlist */}
                <button
                  onClick={() => removeFromWishlist(item.productId)}
                  className="absolute top-2 right-2 p-2 bg-white/80 hover:bg-white rounded-full shadow-md transition-colors"
                >
                  <Heart className="h-4 w-4 fill-red-500 text-red-500" />
                </button>

                {/* Badges */}
                <div className="absolute top-2 left-2 flex flex-col gap-1">
                  {item.product.isNewArrival && (
                    <span className="bg-green-500 text-white text-xs px-2 py-1 rounded">
                      New
                    </span>
                  )}
                  {item.product.isBestSeller && (
                    <span className="bg-orange-500 text-white text-xs px-2 py-1 rounded">
                      Best Seller
                    </span>
                  )}
                  {item.product.originalPrice &&
                    item.product.originalPrice > item.product.price && (
                      <span className="bg-red-500 text-white text-xs px-2 py-1 rounded">
                        {Math.round(
                          ((item.product.originalPrice - item.product.price) /
                            item.product.originalPrice) *
                            100
                        )}
                        % OFF
                      </span>
                    )}
                </div>
              </div>

              <CardContent className="p-4">
                <Link to={`/product/${item.product.id}`}>
                  <h3 className="font-semibold text-lg mb-2 line-clamp-2 group-hover:text-pink-600 transition-colors">
                    {item.product.name}
                  </h3>
                </Link>

                <p className="text-sm text-gray-600 mb-2">
                  {item.product.category}
                </p>

                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xl font-bold text-gray-900">
                    ₹{item.product.price.toLocaleString()}
                  </span>
                  {item.product.originalPrice &&
                    item.product.originalPrice > item.product.price && (
                      <span className="text-sm text-gray-500 line-through">
                        ₹{item.product.originalPrice.toLocaleString()}
                      </span>
                    )}
                </div>

                {/* Available Sizes */}
                <div className="mb-4">
                  <span className="text-sm text-gray-600">Sizes: </span>
                  <span className="text-sm font-medium">
                    {item.product.variants.sizes.join(", ")}
                  </span>
                </div>

                {/* Actions */}
                <div className="flex space-x-2">
                  <Button
                    onClick={() => handleAddToCart(item.productId)}
                    className="flex-1 bg-pink-600 hover:bg-pink-700 text-white text-sm"
                    disabled={!item.product.inStock}
                  >
                    <ShoppingCart className="h-4 w-4 mr-2" />
                    {item.product.inStock ? "Add to Cart" : "Out of Stock"}
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => removeFromWishlist(item.productId)}
                    className="px-3 text-red-600 hover:text-red-700 hover:border-red-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Continue Shopping */}
        <div className="text-center mt-8">
          <Link to="/shop">
            <Button variant="outline" className="px-8">
              Continue Shopping
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};
