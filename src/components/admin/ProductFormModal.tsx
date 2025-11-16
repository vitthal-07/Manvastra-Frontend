import { useState, useEffect } from "react";
import { X } from "lucide-react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { toast } from "sonner";
import { ImageUpload } from "./ImageUpload";

interface ProductFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  product?: any;
}

export const ProductFormModal = ({
  isOpen,
  onClose,
  onSuccess,
  product,
}: ProductFormModalProps) => {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    originalPrice: "",
    category: "",
    fabric: "",
    stock: "",
    tags: "",
    sizes: "",
    colors: "",
    fabrics: "",
    featured: false,
    newArrival: false,
    bestSeller: false,
    festive: false,
    badge: "",
    images: [] as string[],
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name || "",
        description: product.description || "",
        price: product.price?.toString() || "",
        originalPrice: product.originalPrice?.toString() || "",
        category: product.category || "",
        fabric: product.fabric || "",
        stock: product.stock?.toString() || "",
        tags: product.tags?.join(", ") || "",
        sizes: product.sizes?.join(", ") || "",
        colors: product.colors?.join(", ") || "",
        fabrics: product.fabrics?.join(", ") || "",
        featured: product.featured || false,
        newArrival: product.newArrival || false,
        bestSeller: product.bestSeller || false,
        festive: product.festive || false,
        badge: product.badge || "",
        images: product.images || [],
      });
    } else if (!isOpen) {
      // Reset form when modal closes
      setFormData({
        name: "",
        description: "",
        price: "",
        originalPrice: "",
        category: "",
        fabric: "",
        stock: "",
        tags: "",
        sizes: "",
        colors: "",
        fabrics: "",
        featured: false,
        newArrival: false,
        bestSeller: false,
        festive: false,
        badge: "",
        images: [],
      });
    }
  }, [product, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem("admin_token");
      const payload = {
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price),
        originalPrice: formData.originalPrice
          ? parseFloat(formData.originalPrice)
          : null,
        category: formData.category,
        fabric: formData.fabric,
        stock: parseInt(formData.stock),
        tags: formData.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        sizes: formData.sizes
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        colors: formData.colors
          .split(",")
          .map((c) => c.trim())
          .filter(Boolean),
        fabrics: formData.fabrics
          .split(",")
          .map((f) => f.trim())
          .filter(Boolean),
        featured: formData.featured,
        newArrival: formData.newArrival,
        bestSeller: formData.bestSeller,
        festive: formData.festive,
        badge: formData.badge || null,
        images: formData.images,
      };

      const url = product
        ? `http://localhost:8081/api/admin/products/${product.id}`
        : "http://localhost:8081/api/admin/products";

      const response = await fetch(url, {
        method: product ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (data.success) {
        toast.success(
          product
            ? "Product updated successfully"
            : "Product created successfully"
        );
        onSuccess();
        onClose();
      } else {
        toast.error(data.message || "Failed to save product");
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("Failed to save product");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center">
          <h2 className="text-2xl font-bold">
            {product ? "Edit Product" : "Add New Product"}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                Product Name *
              </label>
              <Input
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Category *
              </label>
              <select
                value={formData.category}
                onChange={(e) =>
                  setFormData({ ...formData, category: e.target.value })
                }
                className="w-full border border-gray-300 rounded-md px-3 py-2"
                required
              >
                <option value="">Select Category</option>
                <option value="Short Kurtis">Short Kurtis</option>
                <option value="Halter Short Kurtis">Halter Short Kurtis</option>
                <option value="Indo-Western">Indo-Western</option>
                <option value="Accessories">Accessories</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Price *</label>
              <Input
                type="number"
                step="0.01"
                value={formData.price}
                onChange={(e) =>
                  setFormData({ ...formData, price: e.target.value })
                }
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Original Price
              </label>
              <Input
                type="number"
                step="0.01"
                value={formData.originalPrice}
                onChange={(e) =>
                  setFormData({ ...formData, originalPrice: e.target.value })
                }
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Fabric *</label>
              <Input
                value={formData.fabric}
                onChange={(e) =>
                  setFormData({ ...formData, fabric: e.target.value })
                }
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Stock *</label>
              <Input
                type="number"
                value={formData.stock}
                onChange={(e) =>
                  setFormData({ ...formData, stock: e.target.value })
                }
                required
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium mb-1">
              Description *
            </label>
            <textarea
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="w-full border border-gray-300 rounded-md px-3 py-2 min-h-[100px]"
              required
            />
          </div>

          {/* Variants */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                Sizes (comma separated)
              </label>
              <Input
                value={formData.sizes}
                onChange={(e) =>
                  setFormData({ ...formData, sizes: e.target.value })
                }
                placeholder="S, M, L, XL"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Colors (comma separated)
              </label>
              <Input
                value={formData.colors}
                onChange={(e) =>
                  setFormData({ ...formData, colors: e.target.value })
                }
                placeholder="Red, Blue, Green"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Fabrics (comma separated)
              </label>
              <Input
                value={formData.fabrics}
                onChange={(e) =>
                  setFormData({ ...formData, fabrics: e.target.value })
                }
                placeholder="Cotton, Silk"
              />
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-sm font-medium mb-1">
              Tags (comma separated)
            </label>
            <Input
              value={formData.tags}
              onChange={(e) =>
                setFormData({ ...formData, tags: e.target.value })
              }
              placeholder="casual, trendy, summer"
            />
          </div>

          {/* Flags */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={formData.featured}
                onChange={(e) =>
                  setFormData({ ...formData, featured: e.target.checked })
                }
              />
              <span>Featured</span>
            </label>

            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={formData.newArrival}
                onChange={(e) =>
                  setFormData({ ...formData, newArrival: e.target.checked })
                }
              />
              <span>New Arrival</span>
            </label>

            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={formData.bestSeller}
                onChange={(e) =>
                  setFormData({ ...formData, bestSeller: e.target.checked })
                }
              />
              <span>Best Seller</span>
            </label>

            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={formData.festive}
                onChange={(e) =>
                  setFormData({ ...formData, festive: e.target.checked })
                }
              />
              <span>Festive</span>
            </label>
          </div>

          {/* Badge */}
          <div>
            <label className="block text-sm font-medium mb-1">Badge</label>
            <Input
              value={formData.badge}
              onChange={(e) =>
                setFormData({ ...formData, badge: e.target.value })
              }
              placeholder="New, Sale, Limited"
            />
          </div>

          {/* Images */}
          <div>
            <label className="block text-sm font-medium mb-3">
              Product Images
            </label>
            <ImageUpload
              existingImages={formData.images}
              onImagesChange={(urls) =>
                setFormData({ ...formData, images: urls })
              }
            />
          </div>

          {/* Buttons */}
          <div className="flex justify-end space-x-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-pink-600 hover:bg-pink-700"
              disabled={loading}
            >
              {loading
                ? "Saving..."
                : product
                ? "Update Product"
                : "Create Product"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
