// Product images - these should be actual image files in the assets folder
export const productImages = {
  kurtis: {
    floral1: "/src/assets/images/products/floral-kurti-1.jpg",
    floral1_2: "/src/assets/images/products/floral-kurti-1-alt.png",
    elegant2: "/src/assets/images/products/elegant-kurti-2.jpg",
    fusion3: "/src/assets/images/products/indo-western-3.png",
    embroidered4: "/src/assets/images/products/embroidered-kurti-4.jpg",
    casual5: "/src/assets/images/products/casual-cotton-5.jpg",
    boho6: "/src/assets/images/products/boho-halter-6.png",
  },
  accessories: {
    earrings7: "/src/assets/images/products/statement-earrings.png",
    clutch8: "/src/assets/images/products/embellished-clutch.png",
  },
  categories: {
    shortKurtis: "/src/assets/images/categories/short-kurtis-category.png",
    halterKurtis: "/src/assets/images/categories/halter-kurtis-category.png",
    indoWestern: "/src/assets/images/categories/indo-western-category.jpg",
    accessories: "/src/assets/images/categories/accessories-category.jpg",
  },
  placeholders: {
    kurti: "/src/assets/images/placeholders/kurti-placeholder.jpg",
    product: "/src/assets/images/placeholders/product-placeholder.jpg",
  },
};

// Helper function to get image with fallback
export const getProductImage = (
  imagePath: string,
  fallback: string = productImages.placeholders.product
): string => {
  return imagePath || fallback;
};
