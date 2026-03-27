import { useState, useEffect } from "react";
import { Search, Heart, ShoppingBag, User, Menu, X, Eye } from "lucide-react";

interface HeaderProps {
  onTryOnClick: () => void;
  wishlistCount: number;
}

export default function Header({ onTryOnClick, wishlistCount }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navLinks = ["Home", "Products", "Try On", "About", "Contact"];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? "bg-white/95 backdrop-blur-md shadow-sm" : "bg-white/90 backdrop-blur-sm"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-black rounded-full flex items-center justify-center">
              <Eye className="w-4 h-4 text-white" />
            </div>
            <span className="text-xl font-bold tracking-[0.15em] text-black uppercase">
              OptiTry
            </span>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => (
              <button
                key={link}
                onClick={link === "Try On" ? onTryOnClick : undefined}
                className="text-sm font-medium text-gray-600 hover:text-black tracking-wide uppercase transition-colors duration-200"
              >
                {link}
              </button>
            ))}
          </nav>

          {/* Icons */}
          <div className="flex items-center gap-4">
            <button className="hidden lg:flex text-gray-600 hover:text-black transition-colors">
              <Search className="w-5 h-5" />
            </button>
            <button className="relative text-gray-600 hover:text-black transition-colors">
              <Heart className="w-5 h-5" />
              {wishlistCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-black text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-medium">
                  {wishlistCount}
                </span>
              )}
            </button>
            <button className="hidden lg:flex text-gray-600 hover:text-black transition-colors">
              <ShoppingBag className="w-5 h-5" />
            </button>
            <button className="hidden lg:flex text-gray-600 hover:text-black transition-colors">
              <User className="w-5 h-5" />
            </button>
            <button
              className="lg:hidden text-gray-600 hover:text-black transition-colors"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-gray-100 py-4 space-y-1">
            {navLinks.map((link) => (
              <button
                key={link}
                onClick={() => {
                  if (link === "Try On") onTryOnClick();
                  setMobileOpen(false);
                }}
                className="block w-full text-left px-2 py-3 text-sm font-medium text-gray-700 hover:text-black tracking-wide uppercase transition-colors"
              >
                {link}
              </button>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}
