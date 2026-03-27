import { Star, Eye, ShoppingBag, Heart } from "lucide-react";
import { Product, formatPrice } from "@/data/products";

interface ProductCardProps {
  product: Product;
  isSelected: boolean;
  isWishlisted: boolean;
  onTryOn: (product: Product) => void;
  onBuyNow: (product: Product) => void;
  onWishlist: (product: Product) => void;
}

export default function ProductCard({
  product,
  isSelected,
  isWishlisted,
  onTryOn,
  onBuyNow,
  onWishlist,
}: ProductCardProps) {
  return (
    <div
      className={`group relative bg-white rounded-2xl overflow-hidden transition-all duration-300 cursor-pointer ${
        isSelected
          ? "ring-2 ring-black shadow-xl scale-[1.01]"
          : "shadow-sm hover:shadow-lg hover:-translate-y-1"
      }`}
    >
      {/* Product image */}
      <div className="relative overflow-hidden aspect-[4/3] bg-gray-50">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />

        {/* Wishlist button */}
        <button
          onClick={(e) => { e.stopPropagation(); onWishlist(product); }}
          className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 ${
            isWishlisted
              ? "bg-black text-white"
              : "bg-white/90 text-gray-500 opacity-0 group-hover:opacity-100 hover:bg-black hover:text-white"
          }`}
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? "fill-current" : ""}`} />
        </button>

        {/* Selected badge */}
        {isSelected && (
          <div className="absolute top-3 left-3 bg-black text-white text-xs font-semibold px-2.5 py-1 rounded-full tracking-wide">
            Trying On
          </div>
        )}

        {/* Try On overlay */}
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
          <button
            onClick={(e) => { e.stopPropagation(); onTryOn(product); }}
            className="flex items-center gap-2 bg-white text-black px-5 py-2.5 text-sm font-semibold tracking-wider uppercase hover:bg-gray-100 transition-colors"
          >
            <Eye className="w-4 h-4" />
            Try On
          </button>
        </div>
      </div>

      {/* Card content */}
      <div className="p-4">
        {/* Category & Rating */}
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">
            {product.category}
          </span>
          <div className="flex items-center gap-1">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span className="text-xs font-semibold text-gray-700">{product.rating}</span>
          </div>
        </div>

        {/* Name */}
        <h3 className="font-semibold text-gray-900 text-base mb-1 tracking-tight">
          {product.name}
        </h3>

        {/* Description (short) */}
        <p className="text-xs text-gray-500 leading-relaxed mb-3 line-clamp-2">
          {product.description}
        </p>

        {/* Color dot */}
        <div className="flex items-center gap-1.5 mb-4">
          <span
            className="w-3.5 h-3.5 rounded-full border border-gray-200"
            style={{
              background:
                product.color === "black" ? "#111" :
                product.color === "silver" ? "#c0c0c0" :
                product.color === "gold" ? "#d4af37" :
                product.color === "transparent" ? "linear-gradient(135deg, #fff 0%, #c8d8ff 100%)" :
                "#5c3d2e",
            }}
          />
          <span className="text-xs text-gray-400 capitalize">{product.color}</span>
          <span className="text-gray-200 mx-1">·</span>
          <span className="text-xs text-gray-400">{product.material}</span>
        </div>

        {/* Price + CTA */}
        <div className="flex items-center justify-between gap-2">
          <div className="text-base font-bold text-black">
            {formatPrice(product.price)}
          </div>
          <div className="flex gap-2">
            <button
              onClick={(e) => { e.stopPropagation(); onTryOn(product); }}
              className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold tracking-wide uppercase rounded-lg transition-all duration-200 ${
                isSelected
                  ? "bg-black text-white"
                  : "border border-gray-200 text-gray-700 hover:border-black hover:text-black"
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              {isSelected ? "Active" : "Try"}
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onBuyNow(product);
              }}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold tracking-wide uppercase rounded-lg bg-black text-white hover:bg-gray-900 transition-colors duration-200"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              Buy
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
