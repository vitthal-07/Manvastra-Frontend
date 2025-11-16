import { Link } from "react-router-dom";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { useCart } from "../context/CartContext";
import { productImages } from "../assets/images/products";

export const CartPage = () => {
  const { state, updateQuantity, removeFromCart, clearCart } = useCart();

  const handleQuantityChange = (itemId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeFromCart(itemId);
    } else {
      updateQuantity(itemId, newQuantity);
    }
  };

  if (state.items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <ShoppingBag className="mx-auto h-16 w-16 text-gray-400 mb-4" />
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">
            Your cart is empty
          </h2>
          <p className="text-gray-600 mb-6">
            Discover our beautiful collection of ethnic wear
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
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Cart Items */}
          <div className="lg:w-2/3">
            <div className="flex justify-between items-center mb-6">
              <h1 className="text-3xl font-bold text-gray-900">
                Shopping Cart
              </h1>
              <Button
                variant="outline"
                onClick={clearCart}
                className="text-red-600 hover:text-red-700"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Clear Cart
              </Button>
            </div>

            <div className="space-y-4">
              {state.items.map((item) => (
                <Card key={item.id}>
                  <CardContent className="p-6">
                    <div className="flex flex-col sm:flex-row gap-4">
                      {/* Product Image */}
                      <div className="w-full sm:w-24 h-24 flex-shrink-0">
                        <img
                          src={
                            item.product.images[0] ||
                            productImages.placeholders.kurti
                          }
                          alt={item.product.name}
                          className="w-full h-full object-cover rounded-md"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = productImages.placeholders.kurti;
                          }}
                        />
                      </div>

                      {/* Product Details */}
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-col sm:flex-row sm:justify-between">
                          <div className="mb-4 sm:mb-0">
                            <h3 className="text-lg font-semibold text-gray-900 mb-1">
                              <Link
                                to={`/product/${item.product.id}`}
                                className="hover:text-pink-600"
                              >
                                {item.product.name}
                              </Link>
                            </h3>
                            <p className="text-sm text-gray-600 mb-2">
                              {item.product.category}
                            </p>

                            {/* Variant Info */}
                            <div className="flex flex-wrap gap-2 text-sm text-gray-600">
                              {item.selectedSize && (
                                <span className="bg-gray-100 px-2 py-1 rounded">
                                  Size: {item.selectedSize}
                                </span>
                              )}
                              {item.selectedColor && (
                                <span className="bg-gray-100 px-2 py-1 rounded">
                                  Color: {item.selectedColor}
                                </span>
                              )}
                              {item.selectedFabric && (
                                <span className="bg-gray-100 px-2 py-1 rounded">
                                  Fabric: {item.selectedFabric}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="text-right">
                            <p className="text-lg font-semibold text-gray-900">
                              ₹{item.product.price.toLocaleString()}
                            </p>
                            {item.product.originalPrice &&
                              item.product.originalPrice >
                                item.product.price && (
                                <p className="text-sm text-gray-500 line-through">
                                  ₹{item.product.originalPrice.toLocaleString()}
                                </p>
                              )}
                          </div>
                        </div>

                        {/* Quantity and Remove */}
                        <div className="flex items-center justify-between mt-4">
                          <div className="flex items-center space-x-3">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                handleQuantityChange(item.id, item.quantity - 1)
                              }
                            >
                              <Minus className="h-4 w-4" />
                            </Button>
                            <span className="font-medium px-3">
                              {item.quantity}
                            </span>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                handleQuantityChange(item.id, item.quantity + 1)
                              }
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>

                          <div className="flex items-center space-x-4">
                            <span className="font-semibold text-lg">
                              ₹
                              {(
                                item.product.price * item.quantity
                              ).toLocaleString()}
                            </span>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removeFromCart(item.id)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:w-1/3">
            <Card className="sticky top-6">
              <CardContent className="p-6">
                <h2 className="text-xl font-semibold mb-4">Order Summary</h2>

                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span>
                      Items (
                      {state.items.reduce(
                        (sum, item) => sum + item.quantity,
                        0
                      )}
                      )
                    </span>
                    <span>₹{state.total.toLocaleString()}</span>
                  </div>

                  <div className="flex justify-between">
                    <span>Delivery</span>
                    <span className="text-green-600">Free</span>
                  </div>

                  <div className="border-t pt-3">
                    <div className="flex justify-between font-semibold text-lg">
                      <span>Total</span>
                      <span>₹{state.total.toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                <Button className="w-full mt-6 bg-pink-600 hover:bg-pink-700">
                  Proceed to Checkout
                </Button>

                <div className="mt-4 text-center">
                  <Link
                    to="/shop"
                    className="text-pink-600 hover:text-pink-700 text-sm"
                  >
                    Continue Shopping
                  </Link>
                </div>

                {/* Features */}
                <div className="mt-6 space-y-2 text-sm text-gray-600">
                  <div className="flex items-center">
                    <span className="text-green-600 mr-2">✓</span>
                    Free delivery on orders above ₹999
                  </div>
                  <div className="flex items-center">
                    <span className="text-green-600 mr-2">✓</span>
                    7-day easy returns
                  </div>
                  <div className="flex items-center">
                    <span className="text-green-600 mr-2">✓</span>
                    Secure payments
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};
