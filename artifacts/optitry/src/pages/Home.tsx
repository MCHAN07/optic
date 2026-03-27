import { useState, useRef, useCallback } from "react";
import { Product, products } from "@/data/products";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import CameraTryOn from "@/components/CameraTryOn";
import ProductFilters from "@/components/ProductFilters";
import ProductGrid from "@/components/ProductGrid";
import ProductDetails from "@/components/ProductDetails";
import RecentlyTried from "@/components/RecentlyTried";

interface Filters {
  search: string;
  category: string;
  color: string;
  priceRange: number;
  sort: string;
}

const DEFAULT_FILTERS: Filters = {
  search: "",
  category: "all",
  color: "all",
  priceRange: 0,
  sort: "popularity",
};

export default function Home() {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [wishlist, setWishlist] = useState<Set<number>>(new Set());
  const [triedHistory, setTriedHistory] = useState<Product[]>([]);

  const tryOnRef = useRef<HTMLDivElement>(null);
  const catalogRef = useRef<HTMLDivElement>(null);

  const scrollToTryOn = () => {
    tryOnRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const scrollToCatalog = () => {
    catalogRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleTryOn = useCallback((product: Product) => {
    setSelectedProduct(product);
    setCameraActive(true);
    setTriedHistory((prev) => {
      const filtered = prev.filter((p) => p.id !== product.id);
      return [product, ...filtered].slice(0, 5);
    });
    scrollToTryOn();
  }, []);

  const handleBuyNow = useCallback((product: Product) => {
    window.open(product.buyUrl, "_blank", "noopener,noreferrer");
  }, []);

  const handleWishlist = useCallback((product: Product) => {
    setWishlist((prev) => {
      const next = new Set(prev);
      if (next.has(product.id)) next.delete(product.id);
      else next.add(product.id);
      return next;
    });
  }, []);

  const handleActivateCamera = useCallback(() => {
    setCameraActive(true);
  }, []);

  const handleChangeModel = useCallback(() => {
    scrollToCatalog();
  }, []);

  const handleCloseDetails = useCallback(() => {
    setSelectedProduct(null);
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <Header onTryOnClick={scrollToTryOn} wishlistCount={wishlist.size} />

      {/* Hero */}
      <Hero onStartTryOn={() => { scrollToTryOn(); setCameraActive(true); }} onBrowse={scrollToCatalog} />

      {/* Features strip */}
      <section className="border-y border-gray-100 bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
            {[
              { icon: "👁️", title: "Live Try-On", desc: "Real-time face tracking" },
              { icon: "🚚", title: "Free Shipping", desc: "On orders over Rp 500k" },
              { icon: "↩️", title: "Easy Returns", desc: "30-day hassle-free" },
              { icon: "🔒", title: "Secure Payment", desc: "256-bit SSL encryption" },
            ].map((f) => (
              <div key={f.title} className="py-2">
                <div className="text-2xl mb-2">{f.icon}</div>
                <div className="text-sm font-semibold text-gray-900">{f.title}</div>
                <div className="text-xs text-gray-500 mt-0.5">{f.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Try-On + Catalog Section */}
      <section ref={tryOnRef} className="max-w-7xl mx-auto px-6 lg:px-8 py-16 lg:py-24">
        <div className="text-center mb-12">
          <span className="text-xs font-semibold tracking-[0.3em] uppercase text-gray-400 mb-3 block">
            Virtual Fitting Room
          </span>
          <h2 className="text-3xl lg:text-4xl font-bold text-black mb-4">
            Try Before You Buy
          </h2>
          <p className="text-gray-500 max-w-xl mx-auto">
            Select any frame from our collection and see it on your face instantly.
            Our AI-powered try-on adapts to your face shape and head movements in real time.
          </p>
        </div>

        <div className="grid lg:grid-cols-[400px_1fr] gap-8 items-start">
          {/* Left: Camera + Details */}
          <div className="space-y-6 lg:sticky lg:top-24">
            <CameraTryOn
              selectedProduct={selectedProduct}
              isActive={cameraActive}
              onActivate={handleActivateCamera}
            />

            {selectedProduct && (
              <ProductDetails
                product={selectedProduct}
                cameraActive={cameraActive}
                onBuyNow={handleBuyNow}
                onChangeModel={handleChangeModel}
                onClose={handleCloseDetails}
              />
            )}

            {!selectedProduct && cameraActive && (
              <div className="bg-gray-50 border border-gray-100 rounded-2xl p-6 text-center">
                <p className="text-2xl mb-3">👇</p>
                <p className="text-sm font-medium text-gray-700 mb-1">Pick a Frame to Try On</p>
                <p className="text-xs text-gray-500">Browse the catalog and click "Try" on any product</p>
              </div>
            )}
          </div>

          {/* Right: Catalog */}
          <div ref={catalogRef}>
            <RecentlyTried
              history={triedHistory}
              selectedProduct={selectedProduct}
              onSelect={handleTryOn}
            />
            <ProductFilters filters={filters} onFiltersChange={setFilters} />
            <div className="mt-6">
              <ProductGrid
                filters={filters}
                selectedProduct={selectedProduct}
                wishlist={wishlist}
                onTryOn={handleTryOn}
                onBuyNow={handleBuyNow}
                onWishlist={handleWishlist}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Editorial banner */}
      <section className="bg-black text-white py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="text-xs font-semibold tracking-[0.3em] uppercase text-gray-400 mb-4 block">
                Blue Light Protection
              </span>
              <h2 className="text-3xl lg:text-4xl font-bold mb-4">
                Blue Light Optical Lens
              </h2>
              <p className="text-gray-400 leading-relaxed mb-6">
                All our frames are available with premium blue light filtering lenses,
                protecting your eyes from harmful digital screen emissions without
                compromising on clarity or color accuracy.
              </p>
              <ul className="space-y-3 mb-8">
                {[
                  "99% blue light filtration up to 420nm",
                  "Anti-reflective coating included",
                  "Scratch-resistant hardened surface",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-gray-300">
                    <div className="w-1.5 h-1.5 rounded-full bg-white mt-2 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
              <button
                onClick={scrollToCatalog}
                className="border border-white text-white px-8 py-3 text-sm font-semibold tracking-widest uppercase hover:bg-white hover:text-black transition-colors duration-200"
              >
                View More
              </button>
            </div>
            <div className="relative">
              <div className="aspect-square max-w-sm mx-auto rounded-2xl overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1614715838950-caa8a3cf51b4?w=600&h=600&fit=crop&auto=format"
                  alt="Person wearing glasses"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -bottom-4 -right-4 lg:-right-8 bg-white text-black p-4 rounded-xl shadow-xl max-w-48">
                <p className="text-xs text-gray-500 mb-1">Customer since 2023</p>
                <p className="text-sm font-semibold">"Best glasses I've ever owned"</p>
                <div className="flex mt-2">
                  {"★★★★★".split("").map((s, i) => (
                    <span key={i} className="text-amber-400 text-xs">{s}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 bg-white py-12">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
            <div className="col-span-2 lg:col-span-1">
              <div className="text-xl font-bold tracking-[0.15em] uppercase mb-3">OptiTry</div>
              <p className="text-sm text-gray-500 leading-relaxed">
                The future of eyewear shopping. Try glasses virtually before you buy.
              </p>
            </div>
            {[
              { title: "Shop", links: ["All Frames", "New Arrivals", "Bestsellers", "Sale"] },
              { title: "Support", links: ["FAQ", "Size Guide", "Returns", "Contact"] },
              { title: "Company", links: ["About Us", "Careers", "Press", "Privacy"] },
            ].map((col) => (
              <div key={col.title}>
                <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-4">{col.title}</p>
                <ul className="space-y-2">
                  {col.links.map((link) => (
                    <li key={link}>
                      <a href="#" className="text-sm text-gray-600 hover:text-black transition-colors">
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="border-t border-gray-100 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-gray-400">© 2026 OptiTry. All rights reserved.</p>
            <p className="text-xs text-gray-400">Premium Eyewear · Virtual Try-On Technology</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
