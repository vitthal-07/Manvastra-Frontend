import { useState, useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import { Grid, List, SlidersHorizontal } from "lucide-react";
import { Button } from "../components/ui/button";
import { ProductCard } from "../components/product/ProductCard";
import { apiClient } from "../lib/api";
import type { Product, FilterOptions, ProductQueryParams } from "../types";
import { decodeFilterValue } from "../types";
import { Input } from "@/components/ui/input";

export const CategoryPage = () => {
  const { category } = useParams<{ category: string }>();
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState("default");
  const priceTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const [priceInputs, setPriceInputs] = useState({
    min: "",
    max: "",
  });

  const [filters, setFilters] = useState<FilterOptions>({
    priceRange: [0, 5000],
    sizes: [],
    colors: [],
    fabrics: [],
    styles: [],
  });

  useEffect(() => {
    const fetchProducts = async () => {
      if (!category) return;

      setIsLoading(true);
      try {
        const decodedCategory = decodeFilterValue(category);

        // Build query params from current filters
        const queryParams: ProductQueryParams = {
          sizes: filters.sizes.length > 0 ? filters.sizes : undefined,
          colors: filters.colors.length > 0 ? filters.colors : undefined,
          fabrics: filters.fabrics.length > 0 ? filters.fabrics : undefined,
          sortBy: sortBy !== "default" ? sortBy : undefined,
        };

        // Only add price filters if user has set them
        if (priceInputs.min && parseFloat(priceInputs.min) > 0) {
          queryParams.minPrice = parseFloat(priceInputs.min);
        }
        if (priceInputs.max && parseFloat(priceInputs.max) < 50000) {
          queryParams.maxPrice = parseFloat(priceInputs.max);
        }

        const response = await apiClient.getProductsByCategory(
          decodedCategory,
          queryParams
        );

        if (response.success) {
          setProducts(response.data || []);
          setFilteredProducts(response.data || []);
        } else {
          setProducts([]);
          setFilteredProducts([]);
        }
      } catch (error) {
        console.error("Failed to fetch products:", error);
        setProducts([]);
        setFilteredProducts([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProducts();
  }, [
    category,
    priceInputs,
    filters.sizes,
    filters.colors,
    filters.fabrics,
    sortBy,
  ]);

  useEffect(() => {
    // Client-side sorting only
    let filtered = [...products];

    switch (sortBy) {
      case "price-low":
        filtered = filtered.sort((a, b) => a.price - b.price);
        break;
      case "price-high":
        filtered = filtered.sort((a, b) => b.price - a.price);
        break;
      case "name":
        filtered = filtered.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "newest":
        filtered = filtered.sort(
          (a, b) => (b.isNewArrival ? 1 : 0) - (a.isNewArrival ? 1 : 0)
        );
        break;
    }

    setFilteredProducts(filtered);
  }, [products, sortBy]);

  const toggleFilter = (
    type: "sizes" | "colors" | "fabrics" | "styles",
    value: string
  ) => {
    setFilters((prev) => {
      const currentArray = prev[type] as string[];
      return {
        ...prev,
        [type]: currentArray.includes(value)
          ? currentArray.filter((item) => item !== value)
          : [...currentArray, value],
      };
    });
  };

  const handlePriceInputChange = (type: "min" | "max", value: string) => {
    setPriceInputs((prev) => ({ ...prev, [type]: value }));

    if (priceTimeoutRef.current) {
      clearTimeout(priceTimeoutRef.current);
    }

    priceTimeoutRef.current = setTimeout(() => {
      const minPrice =
        type === "min" ? parseFloat(value) || 0 : filters.priceRange[0];
      const maxPrice =
        type === "max" ? parseFloat(value) || 50000 : filters.priceRange[1];

      setFilters((prev) => ({
        ...prev,
        priceRange: [minPrice, maxPrice],
      }));
    }, 500);
  };

  const clearFilters = () => {
    setPriceInputs({ min: "", max: "" });
    setFilters({
      priceRange: [0, 50000],
      sizes: [],
      colors: [],
      fabrics: [],
      styles: [],
    });
  };

  const allSizes = Array.from(
    new Set(products.flatMap((p) => p.variants?.sizes || []))
  );
  const allColors = Array.from(
    new Set(products.flatMap((p) => p.variants?.colors || []))
  );
  const allFabrics = Array.from(
    new Set(products.flatMap((p) => p.variants?.fabrics || []))
  );

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (priceTimeoutRef.current) {
        clearTimeout(priceTimeoutRef.current);
      }
    };
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading products...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {category && decodeFilterValue(category)}
            </h1>
            <p className="text-gray-600">
              {filteredProducts.length} products found
            </p>
          </div>

          {/* Controls */}
          <div className="flex items-center space-x-4 mt-4 sm:mt-0">
            {/* Sort */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-2 text-sm"
            >
              <option value="default">Sort by</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="name">Name: A to Z</option>
              <option value="newest">Newest First</option>
            </select>

            {/* View Mode */}
            <div className="flex border border-gray-300 rounded-md">
              <Button
                variant={viewMode === "grid" ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode("grid")}
                className="rounded-r-none"
              >
                <Grid className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === "list" ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode("list")}
                className="rounded-l-none border-l"
              >
                <List className="h-4 w-4" />
              </Button>
            </div>

            {/* Filter Toggle */}
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center space-x-2"
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span>Filters</span>
            </Button>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar Filters */}
          <div
            className={`lg:w-64 ${showFilters ? "block" : "hidden lg:block"}`}
          >
            <div className="bg-white rounded-lg shadow-sm p-6 sticky top-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-lg">Filters</h3>
                <Button variant="ghost" size="sm" onClick={clearFilters}>
                  Clear
                </Button>
              </div>

              {/* Price Range */}
              <div className="mb-6">
                <h4 className="font-medium mb-3">Price Range</h4>
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-gray-600 mb-1 block">
                        Min Price
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                          ₹
                        </span>
                        <Input
                          type="number"
                          placeholder="0"
                          value={priceInputs.min}
                          onChange={(e) =>
                            handlePriceInputChange("min", e.target.value)
                          }
                          className="pl-7"
                          min="0"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs text-gray-600 mb-1 block">
                        Max Price
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                          ₹
                        </span>
                        <Input
                          type="number"
                          placeholder="50000"
                          value={priceInputs.max}
                          onChange={(e) =>
                            handlePriceInputChange("max", e.target.value)
                          }
                          className="pl-7"
                          min="0"
                        />
                      </div>
                    </div>
                  </div>
                  {(priceInputs.min || priceInputs.max) && (
                    <p className="text-xs text-gray-600">
                      {priceInputs.min || "0"} - ₹{priceInputs.max || "50000"}
                    </p>
                  )}
                </div>
              </div>

              {/* Sizes */}
              {allSizes.length > 0 && (
                <div className="mb-6">
                  <h4 className="font-medium mb-3">Sizes</h4>
                  <div className="flex flex-wrap gap-2">
                    {allSizes.map((size) => (
                      <button
                        key={size}
                        onClick={() => toggleFilter("sizes", size)}
                        className={`px-3 py-1 text-sm border rounded ${
                          filters.sizes.includes(size)
                            ? "border-pink-600 bg-pink-50 text-pink-600"
                            : "border-gray-300 hover:border-gray-400"
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Colors */}
              {allColors.length > 0 && (
                <div className="mb-6">
                  <h4 className="font-medium mb-3">Colors</h4>
                  <div className="space-y-2">
                    {allColors.map((color) => (
                      <label key={color} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={filters.colors.includes(color)}
                          onChange={() => toggleFilter("colors", color)}
                          className="mr-2"
                        />
                        <span className="text-sm">{color}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Fabrics */}
              {allFabrics.length > 0 && (
                <div className="mb-6">
                  <h4 className="font-medium mb-3">Fabrics</h4>
                  <div className="space-y-2">
                    {allFabrics.map((fabric) => (
                      <label key={fabric} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={filters.fabrics.includes(fabric)}
                          onChange={() => toggleFilter("fabrics", fabric)}
                          className="mr-2"
                        />
                        <span className="text-sm">{fabric}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Products Grid */}
          <div className="flex-1">
            {filteredProducts.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg">
                  No products found in this category.
                </p>
                <Button onClick={clearFilters} className="mt-4">
                  Clear Filters
                </Button>
              </div>
            ) : (
              <div
                className={`grid gap-6 ${
                  viewMode === "grid"
                    ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                    : "grid-cols-1"
                }`}
              >
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
