// components/shop/FeaturedProducts.tsx
import { Heart } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { SittingYarnBuddy, type YarnPalette } from "./SittingYarnBuddy";

const dummyProducts = [
  {
    id: 1,
    name: "Tennis Set",
    tag: "bestseller",
    price: "₹1,999",
    img: "https://i.pinimg.com/control1/1200x/9c/fb/c2/9cfbc2153bbe634176f015cc9e1cfbe8.jpg",
  },
  {
    id: 2,
    name: "Soft Ribbed Top",
    tag: "new drop",
    price: "₹899",
    img: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 3,
    name: "Casual Wear",
    tag: "cozy pick",
    price: "₹2,499",
    img: "https://i.pinimg.com/736x/3f/02/4e/3f024ef672241a7f22ac535562b0c672.jpg",
  },
  {
    id: 4,
    name: "Wide Leg Jeans",
    tag: "soft staple",
    price: "₹2,299",
    img: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=600&q=80",
  },
];

const PALETTES: YarnPalette[] = ["strawberry", "butter", "lavender", "peach"];
const BUBBLES = ["cute pick ♡", "so soft~", "try me! ✦", "cozy vibes"];

const FeaturedProducts = () => {
  const gridRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const [likedIds, setLikedIds] = useState<Record<number, boolean>>({});
  const [sitterState, setSitterState] = useState<{
    cardIndex: number;
    palette: YarnPalette;
    bubble: string;
    position: "left" | "center";
  }>({
    cardIndex: 1,
    palette: "strawberry",
    bubble: "cute pick ♡",
    position: "left",
  });

  // Pause timer when grid is off-screen
  useEffect(() => {
    const el = gridRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Randomly hop the sitting yarn buddy to another card every 8 seconds
  useEffect(() => {
    if (!inView) return;
    const interval = setInterval(() => {
      setSitterState((prev) => {
        let nextIndex = Math.floor(Math.random() * dummyProducts.length);
        if (nextIndex === prev.cardIndex) {
          nextIndex = (nextIndex + 1) % dummyProducts.length;
        }
        return {
          cardIndex: nextIndex,
          palette: PALETTES[Math.floor(Math.random() * PALETTES.length)],
          bubble: BUBBLES[Math.floor(Math.random() * BUBBLES.length)],
          position: Math.random() > 0.5 ? "left" : "center",
        };
      });
    }, 8000);

    return () => clearInterval(interval);
  }, [inView]);

  const toggleLike = (id: number) => {
    setLikedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    /* pt-10 gives plenty of breathing room for the sitting yarn buddy on top */
    <div
      ref={gridRef}
      className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-7 pt-10"
    >
      {dummyProducts.map((product, index) => {
        const isSittingHere = sitterState.cardIndex === index;
        const isLiked = !!likedIds[product.id];

        return (
          <div key={product.id} className="group relative flex flex-col">
            {/* Randomly Perched Dangling-Legs Yarn Character */}
            {isSittingHere && (
              <SittingYarnBuddy
                key={`${sitterState.cardIndex}-${sitterState.palette}`}
                palette={sitterState.palette}
                position={sitterState.position}
                bubbleText={sitterState.bubble}
                className="animate-in fade-in zoom-in-75 duration-500"
              />
            )}

            {/* Cute Korean Card Shell */}
            <div className="flex flex-col bg-white/85 backdrop-blur-sm p-2.5 rounded-[1.75rem] border border-pink-100/90 shadow-[0_8px_24px_rgba(232,162,184,0.12)] hover:shadow-[0_14px_32px_rgba(232,162,184,0.24)] hover:-translate-y-1 transition-all duration-400 cursor-pointer">
              {/* Image Container */}
              <div className="relative w-full aspect-[4/5] overflow-hidden rounded-[1.25rem] bg-[#FFF2F6]">
                <img
                  src={product.img}
                  alt={product.name}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-106"
                />

                {/* Mini Tag */}
                <span className="absolute bottom-2.5 left-2.5 rounded-full bg-white/90 backdrop-blur-sm border border-pink-100 px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-[#C46B88]">
                  ✿ {product.tag}
                </span>

                {/* Heart Wishlist Toggle */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleLike(product.id);
                  }}
                  aria-label="Toggle wishlist"
                  className="absolute top-2.5 right-2.5 size-8 rounded-full bg-white/90 backdrop-blur-sm border border-pink-100 flex items-center justify-center shadow-sm hover:scale-110 active:scale-90 transition-transform cursor-pointer"
                >
                  <Heart
                    className={`size-3.5 transition-colors ${
                      isLiked
                        ? "fill-[#FF7A9E] text-[#FF7A9E]"
                        : "text-[#8A676D]"
                    }`}
                  />
                </button>
              </div>

              {/* Clean Korean Minimal Typography */}
              <div className="flex items-center justify-between px-1.5 pt-3 pb-1">
                <div className="min-w-0">
                  <h4 className="text-[#543D3F] text-sm font-semibold truncate group-hover:text-[#C96484] transition-colors">
                    {product.name}
                  </h4>
                  <p className="text-[#9E7B82] text-xs sm:text-sm font-medium mt-0.5">
                    {product.price}
                  </p>
                </div>
                <span className="shrink-0 size-7 rounded-full bg-[#FFF0F5] text-[#D17391] flex items-center justify-center text-xs font-semibold group-hover:bg-[#E89EB5] group-hover:text-white transition-colors">
                  ♡
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default FeaturedProducts;