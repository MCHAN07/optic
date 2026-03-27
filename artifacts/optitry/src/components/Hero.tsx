import { ArrowRight, Camera } from "lucide-react";

interface HeroProps {
  onStartTryOn: () => void;
  onBrowse: () => void;
}

export default function Hero({ onStartTryOn, onBrowse }: HeroProps) {
  return (
    <section className="relative min-h-screen flex items-center pt-16 lg:pt-20 overflow-hidden bg-white">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 w-full py-16 lg:py-24">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Left: Editorial Text Block */}
          <div className="order-2 lg:order-1">
            <div className="inline-block mb-6">
              <span className="text-xs font-semibold tracking-[0.3em] uppercase text-gray-400 border border-gray-200 px-4 py-2 rounded-full">
                Virtual Try-On Technology
              </span>
            </div>

            {/* Big editorial heading inspired by reference */}
            <div className="mb-8">
              <div className="text-[5rem] lg:text-[7rem] font-black leading-none tracking-tight text-black select-none">
                <div>T</div>
                <div>EYE</div>
                <div className="text-gray-200">VISION</div>
                <div className="text-[1.5rem] lg:text-[2rem] font-light tracking-[0.4em] uppercase text-gray-400 mt-2">
                  TRY ON
                </div>
              </div>
            </div>

            <h1 className="text-2xl lg:text-3xl font-light text-gray-800 mb-4 leading-snug">
              Try Glasses <em className="italic font-medium text-black">Live</em>{" "}
              Before You Buy
            </h1>
            <p className="text-gray-500 text-base lg:text-lg leading-relaxed mb-10 max-w-md">
              Experience the future of eyewear shopping. Our AI-powered virtual try-on
              lets you see exactly how each frame looks on your face — in real time.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={onStartTryOn}
                className="flex items-center justify-center gap-3 bg-black text-white px-8 py-4 text-sm font-semibold tracking-widest uppercase hover:bg-gray-900 transition-colors duration-200 group"
              >
                <Camera className="w-4 h-4" />
                Start Try-On
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
              <button
                onClick={onBrowse}
                className="flex items-center justify-center gap-3 border border-gray-300 text-black px-8 py-4 text-sm font-semibold tracking-widest uppercase hover:border-black transition-colors duration-200"
              >
                Browse Collection
              </button>
            </div>

            <div className="mt-12 flex items-center gap-8">
              {[
                { number: "500+", label: "Frames" },
                { number: "50k+", label: "Happy Customers" },
                { number: "4.9★", label: "Average Rating" },
              ].map((stat) => (
                <div key={stat.label}>
                  <div className="text-2xl font-bold text-black">{stat.number}</div>
                  <div className="text-xs tracking-widest uppercase text-gray-400 mt-1">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Hero Visual */}
          <div className="order-1 lg:order-2 relative">
            <div className="relative">
              {/* Main hero image */}
              <div className="relative rounded-none overflow-hidden aspect-[4/5] bg-gray-50">
                <img
                  src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&h=1000&fit=crop&auto=format"
                  alt="Luxury eyewear editorial"
                  className="w-full h-full object-cover"
                />
                {/* Overlay promo card */}
                <div className="absolute bottom-6 left-6 right-6 bg-white/95 backdrop-blur-sm p-5 shadow-lg">
                  <p className="text-xs tracking-[0.3em] uppercase text-gray-400 mb-1">New Collection 2026</p>
                  <p className="text-lg font-bold text-black">Vision You Deserve</p>
                  <p className="text-sm text-gray-500 mt-1">Offering you the finest optical experience</p>
                  <button
                    onClick={onBrowse}
                    className="mt-3 text-xs font-semibold tracking-widest uppercase text-black border-b border-black pb-0.5 hover:text-gray-600 hover:border-gray-600 transition-colors"
                  >
                    View More →
                  </button>
                </div>
              </div>

              {/* Floating accent elements */}
              <div className="absolute -top-4 -right-4 w-24 h-24 bg-gray-100 rounded-full -z-10" />
              <div className="absolute -bottom-6 -left-6 w-16 h-16 bg-gray-200 rounded-full -z-10" />
            </div>

            {/* Small secondary image */}
            <div className="absolute top-8 -left-4 lg:-left-12 w-28 h-28 lg:w-36 lg:h-36 rounded-full overflow-hidden border-4 border-white shadow-xl">
              <img
                src="https://images.unsplash.com/photo-1574258495973-f010dfbb5371?w=200&h=200&fit=crop&auto=format"
                alt="Glasses detail"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Subtle background decoration */}
      <div className="absolute top-0 right-0 w-1/3 h-full bg-gray-50 -z-10" />
    </section>
  );
}
