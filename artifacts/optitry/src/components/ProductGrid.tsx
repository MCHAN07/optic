import { useMemo } from "react";
import { Product, products, priceRanges } from "@/data/products";
import ProductCard from "./ProductCard";

interface Filters {
  search: string;
  category: string;
  color: string;
  priceRange: number;
  sort: string;
}

interface ProductGridProps {
  filters: Filters;
  selectedProduct: Product | null;
  wishlist: Set<number>;
  onTryOn: (product: Product) => void;
  onBuyNow: (product: Product) => void;
  onWishlist: (product: Product) => void;
}

export default function ProductGrid({
  filters,
  selectedProduct,
  wishlist,
  onTryOn,
  onBuyNow,
  onWishlist,
}: ProductGridProps) {
  const filtered = useMemo(() => {
    let result = [...products];

    // Search
    if (filters.search.trim()) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }

    // Category
    if (filters.category !== "all") {
      result = result.filter((p) => p.category === filters.category);
    }

    // Color
    if (filters.color !== "all") {
      result = result.filter((p) => p.color === filters.color);
    }

    // Price
    const range = priceRanges[filters.priceRange];
    if (range) {
      result = result.filter((p) => p.price >= range.min && p.price <= range.max);
    }

    // Sort
    if (filters.sort === "price-asc") {
      result.sort((a, b) => a.price - b.price);
    } else if (filters.sort === "price-desc") {
      result.sort((a, b) => b.price - a.price);
    } else if (filters.sort === "rating") {
      result.sort((a, b) => b.rating - a.rating);
    }
    // popularity = default order

    return result;
  }, [filters]);

  if (filtered.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
          <span className="text-2xl">👓</span>
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">No frames found</h3>
        <p className="text-gray-500 text-sm max-w-xs">
          Try adjusting your filters or search query to find the perfect frames.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-gray-500">
          <span className="font-semibold text-black">{filtered.length}</span>{" "}
          {filtered.length === 1 ? "frame" : "frames"} found
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {filtered.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            isSelected={selectedProduct?.id === product.id}
            isWishlisted={wishlist.has(product.id)}
            onTryOn={onTryOn}
            onBuyNow={onBuyNow}
            onWishlist={onWishlist}
          />
        ))}
      </div>
    </div>
  );
}
