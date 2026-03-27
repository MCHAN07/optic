import { Star, ShoppingBag, RefreshCcw, X, ExternalLink } from "lucide-react";
import { Product, formatPrice } from "@/data/products";

interface ProductDetailsProps {
  product: Product;
  cameraActive: boolean;
  onBuyNow: (product: Product) => void;
  onChangeModel: () => void;
  onClose: () => void;
}

export default function ProductDetails({
  product,
  cameraActive,
  onBuyNow,
  onChangeModel,
  onClose,
}: ProductDetailsProps) {
  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest">
            {product.category}
          </span>
          <h2 className="text-2xl font-bold text-black mt-1">{product.name}</h2>
        </div>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-black transition-colors mt-1"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Image */}
      <div className="rounded-xl overflow-hidden aspect-[4/3] bg-gray-50 mb-5">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover"
        />
      </div>

      {/* Rating & Price */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-1.5">
          {[1, 2, 3, 4, 5].map((s) => (
            <Star
              key={s}
              className={`w-4 h-4 ${s <= Math.round(product.rating) ? "fill-amber-400 text-amber-400" : "text-gray-200"}`}
            />
          ))}
          <span className="text-sm font-semibold text-gray-700 ml-1">{product.rating}</span>
        </div>
        <div className="text-xl font-bold text-black">{formatPrice(product.price)}</div>
      </div>

      {/* Description */}
      <p className="text-sm text-gray-600 leading-relaxed mb-5">{product.description}</p>

      {/* Specs grid */}
      <div className="grid grid-cols-2 gap-3 mb-5">
        {[
          { label: "Material", value: product.material },
          { label: "Frame Size", value: product.frameSize },
          { label: "Color", value: product.color },
          { label: "Category", value: product.category },
        ].map(({ label, value }) => (
          <div key={label} className="bg-gray-50 rounded-xl px-4 py-3">
            <p className="text-xs text-gray-400 uppercase tracking-wider mb-0.5">{label}</p>
            <p className="text-sm font-semibold text-gray-900 capitalize">{value}</p>
          </div>
        ))}
      </div>

      {/* Try-on status */}
      <div className={`flex items-center gap-2 px-4 py-3 rounded-xl mb-5 ${
        cameraActive
          ? "bg-green-50 text-green-700 border border-green-100"
          : "bg-gray-50 text-gray-500 border border-gray-100"
      }`}>
        <div className={`w-2 h-2 rounded-full ${cameraActive ? "bg-green-500 animate-pulse" : "bg-gray-300"}`} />
        <span className="text-xs font-medium">
          {cameraActive ? "Currently live in try-on preview" : "Activate camera to try on"}
        </span>
      </div>

      {/* CTAs */}
      <div className="space-y-3">
        <button
          onClick={() => onBuyNow(product)}
          className="w-full flex items-center justify-center gap-2 bg-black text-white py-3.5 text-sm font-semibold tracking-widest uppercase hover:bg-gray-900 transition-colors rounded-xl"
        >
          <ShoppingBag className="w-4 h-4" />
          Buy Now
          <ExternalLink className="w-3.5 h-3.5 opacity-60" />
        </button>
        <button
          onClick={onChangeModel}
          className="w-full flex items-center justify-center gap-2 border border-gray-200 text-gray-700 py-3.5 text-sm font-semibold tracking-widest uppercase hover:border-black hover:text-black transition-colors rounded-xl"
        >
          <RefreshCcw className="w-4 h-4" />
          Change Model
        </button>
      </div>

      {/* Share link */}
      <button
        onClick={() => { navigator.clipboard.writeText(product.buyUrl); }}
        className="mt-3 w-full text-center text-xs text-gray-400 hover:text-black transition-colors"
      >
        Copy product link
      </button>
    </div>
  );
}
