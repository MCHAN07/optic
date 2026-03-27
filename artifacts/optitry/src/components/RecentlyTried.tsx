import { Clock, Eye } from "lucide-react";
import { Product, formatPrice } from "@/data/products";

interface RecentlyTriedProps {
  history: Product[];
  selectedProduct: Product | null;
  onSelect: (product: Product) => void;
}

export default function RecentlyTried({ history, selectedProduct, onSelect }: RecentlyTriedProps) {
  if (history.length === 0) return null;

  return (
    <div className="mb-6">
      <div className="flex items-center gap-2 mb-3">
        <Clock className="w-4 h-4 text-gray-400" />
        <span className="text-xs font-semibold text-gray-400 tracking-[0.1em] uppercase">
          Recently Tried
        </span>
      </div>
      <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
        {history.map((product) => (
          <button
            key={product.id}
            onClick={() => onSelect(product)}
            className={`flex-shrink-0 flex items-center gap-3 p-2.5 rounded-xl border transition-all duration-200 ${
              selectedProduct?.id === product.id
                ? "border-black bg-black text-white"
                : "border-gray-200 bg-white text-gray-700 hover:border-gray-400"
            }`}
          >
            <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0">
              <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
            </div>
            <div className="text-left">
              <p className={`text-xs font-semibold ${selectedProduct?.id === product.id ? "text-white" : "text-gray-900"}`}>
                {product.name}
              </p>
              <p className={`text-xs ${selectedProduct?.id === product.id ? "text-gray-300" : "text-gray-400"}`}>
                {formatPrice(product.price)}
              </p>
            </div>
            {selectedProduct?.id === product.id && (
              <Eye className="w-3.5 h-3.5 text-white/80" />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
