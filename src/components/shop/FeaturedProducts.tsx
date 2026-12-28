// components/shop/FeaturedProducts.tsx
import { Heart } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { SittingYarnBuddy, type YarnPalette } from "./SittingYarnBuddy";

export interface FeaturedProduct {
  /** Supports static numeric IDs now and PostgreSQL UUID strings later */
  id: string | number;
  name: string;
  tag: string;
  price: string | number;
  img: string;
  /** Optional DB slug if you later prefer /shop/product/:slug */
  slug?: string;
}

const dummyProducts: FeaturedProduct[] = [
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

interface FeaturedProductsProps {
  /** Pass live products from RTK Query later; falls back to static data for now */
  products?: FeaturedProduct[];
  /** Matches your React Router product detail route prefix */
  productBasePath?: string;
  /** Optional callback to wire up wishlist API mutation later */
  onToggleWishlist?: (productId: string | number, nextLiked: boolean) => void;
}

const formatPrice = (price: string | number) =>
  typeof price === "number" ? `₹${price.toLocaleString("en-IN")}` : price;

const FeaturedProducts = ({
  products = dummyProducts,
  productBasePath = "/shop/product",
  onToggleWishlist,
}: FeaturedProductsProps) => {
  const gridRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [sitterState, setSitterState] = useState<{
    cardIndex: number;
    palette: YarnPalette;
    bubble: string;
    position: "left" | "center";
  }>({
    cardIndex: Math.min(1, Math.max(0, products.length - 1)),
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
    if (!inView || products.length <= 1) return;
    const interval = setInterval(() => {
      setSitterState((prev) => {
        let nextIndex = Math.floor(Math.random() * products.length);
        if (nextIndex === prev.cardIndex) {
          nextIndex = (nextIndex + 1) % products.length;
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
  }, [inView, products.length]);

  const toggleLike = (id: string | number) => {
    const key = String(id);
    setLikedIds((prev) => {
      const nextLiked = !prev[key];
      onToggleWishlist?.(id, nextLiked);
      return { ...prev, [key]: nextLiked };
    });
  };

  if (!products.length) return null;

  return (
    /* pt-10 gives plenty of breathing room for the sitting yarn buddy on top */
    <div
      ref={gridRef}
      className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-7 pt-10"
    >
      {products.map((product, index) => {
        const isSittingHere = sitterState.cardIndex === index;
        const isLiked = !!likedIds[String(product.id)];
        const productUrl = `${productBasePath}/${encodeURIComponent(
          String(product.id)
        )}`;

        return (
          <article key={product.id} className="group relative flex flex-col">
            {/* Randomly Perched Dangling-Legs Yarn Character (outside link area) */}
            {isSittingHere && (
              <SittingYarnBuddy
                key={`${sitterState.cardIndex}-${sitterState.palette}`}
                palette={sitterState.palette}
                position={sitterState.position}
                bubbleText={sitterState.bubble}
                className="animate-in fade-in zoom-in-75 duration-500"
              />
            )}

            {/* Cute Korean Card Shell (`relative` anchors the stretched Link overlay) */}
            <div className="relative flex flex-col bg-white/85 backdrop-blur-sm p-2.5 rounded-[1.75rem] border border-pink-100/90 shadow-[0_8px_24px_rgba(232,162,184,0.12)] hover:shadow-[0_14px_32px_rgba(232,162,184,0.24)] hover:-translate-y-1 focus-within:ring-2 focus-within:ring-[#E89EB5] transition-all duration-400">
              {/* Image Container (no z-index here so z-20 buttons stay above the z-10 stretched link) */}
              <div className="relative w-full aspect-[4/5] overflow-hidden rounded-[1.25rem] bg-[#FFF2F6]">
                <img
                  src={product.img}
                  alt={product.name}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-106"
                />

                {/* Mini Tag */}
                <span className="pointer-events-none absolute bottom-2.5 left-2.5 rounded-full bg-white/90 backdrop-blur-sm border border-pink-100 px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-[#C46B88]">
                  ✿ {product.tag}
                </span>

                {/* Heart Wishlist Toggle — z-20 keeps it cleanly above the stretched card Link */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleLike(product.id);
                  }}
                  aria-label={
                    isLiked
                      ? `Remove ${product.name} from wishlist`
                      : `Add ${product.name} to wishlist`
                  }
                  aria-pressed={isLiked}
                  className="absolute top-2.5 right-2.5 z-20 size-8 rounded-full bg-white/90 backdrop-blur-sm border border-pink-100 flex items-center justify-center shadow-sm hover:scale-110 active:scale-90 transition-transform cursor-pointer"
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
                    {/* Stretched Link covers the entire card shell without wrapping interactive buttons */}
                    <Link
                      to={productUrl}
                      state={{ product }}
                      className="focus:outline-none after:content-[''] after:absolute after:inset-0 after:z-10 after:rounded-[1.75rem]"
                    >
                      {product.name}
                    </Link>
                  </h4>
                  <p className="text-[#9E7B82] text-xs sm:text-sm font-medium mt-0.5">
                    {formatPrice(product.price)}
                  </p>
                </div>
                <span
                  aria-hidden="true"
                  className="shrink-0 size-7 rounded-full bg-[#FFF0F5] text-[#D17391] flex items-center justify-center text-xs font-semibold group-hover:bg-[#E89EB5] group-hover:text-white transition-colors"
                >
                  ♡
                </span>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
};

export default FeaturedProducts;