import { Search, SlidersHorizontal, X } from "lucide-react";
import { categories, colors, priceRanges, sortOptions } from "@/data/products";

interface Filters {
  search: string;
  category: string;
  color: string;
  priceRange: number;
  sort: string;
}

interface ProductFiltersProps {
  filters: Filters;
  onFiltersChange: (f: Filters) => void;
}

export default function ProductFilters({ filters, onFiltersChange }: ProductFiltersProps) {
  const update = (partial: Partial<Filters>) =>
    onFiltersChange({ ...filters, ...partial });

  const hasActiveFilters =
    filters.search !== "" ||
    filters.category !== "all" ||
    filters.color !== "all" ||
    filters.priceRange !== 0 ||
    filters.sort !== "popularity";

  const reset = () =>
    onFiltersChange({ search: "", category: "all", color: "all", priceRange: 0, sort: "popularity" });

  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-gray-500" />
          <span className="text-sm font-semibold text-gray-900 tracking-wide uppercase">Filters</span>
        </div>
        {hasActiveFilters && (
          <button
            onClick={reset}
            className="flex items-center gap-1 text-xs text-gray-400 hover:text-black transition-colors"
          >
            <X className="w-3 h-3" />
            Clear all
          </button>
        )}
      </div>

      {/* Search */}
      <div className="relative mb-5">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="search"
          value={filters.search}
          onChange={(e) => update({ search: e.target.value })}
          placeholder="Search frames..."
          className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-black transition-colors placeholder:text-gray-400"
        />
      </div>

      {/* Category */}
      <div className="mb-5">
        <p className="text-xs font-semibold text-gray-400 tracking-[0.1em] uppercase mb-3">Category</p>
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => update({ category: cat })}
              className={`px-3 py-1.5 text-xs font-medium rounded-full capitalize transition-all duration-150 ${
                filters.category === cat
                  ? "bg-black text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Color */}
      <div className="mb-5">
        <p className="text-xs font-semibold text-gray-400 tracking-[0.1em] uppercase mb-3">Color</p>
        <div className="flex flex-wrap gap-2">
          {colors.map((col) => (
            <button
              key={col}
              onClick={() => update({ color: col })}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-full capitalize transition-all duration-150 ${
                filters.color === col
                  ? "bg-black text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {col !== "all" && (
                <span
                  className="w-3 h-3 rounded-full border border-white/40 flex-shrink-0"
                  style={{
                    background:
                      col === "black" ? "#111" :
                      col === "silver" ? "#c0c0c0" :
                      col === "gold" ? "#d4af37" :
                      col === "transparent" ? "linear-gradient(135deg, #fff 0%, #e0e8ff 100%)" :
                      "#5c3d2e",
                  }}
                />
              )}
              {col}
            </button>
          ))}
        </div>
      </div>

      {/* Price */}
      <div className="mb-5">
        <p className="text-xs font-semibold text-gray-400 tracking-[0.1em] uppercase mb-3">Price Range</p>
        <div className="space-y-2">
          {priceRanges.map((range, i) => (
            <button
              key={i}
              onClick={() => update({ priceRange: i })}
              className={`w-full text-left px-3 py-2 text-sm rounded-lg transition-all duration-150 ${
                filters.priceRange === i
                  ? "bg-black text-white font-medium"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>

      {/* Sort */}
      <div>
        <p className="text-xs font-semibold text-gray-400 tracking-[0.1em] uppercase mb-3">Sort By</p>
        <select
          value={filters.sort}
          onChange={(e) => update({ sort: e.target.value })}
          className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-black appearance-none bg-white transition-colors cursor-pointer"
        >
          {sortOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
