import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Heart,
  HelpCircle,
  Home,
  Search,
  ShoppingBag,
  Sparkles,
} from "lucide-react";

import AbstractCuteBackground from "@/components/shop/AbstractCuteBackground";
import CuteYarn404 from "@/components/shop/notfound/CuteYarn404";

const QUICK_LINKS = [
  { to: "/shop/products", label: "All Pieces", icon: Sparkles },
  { to: "/shop/orders", label: "My Orders", icon: ShoppingBag },
  { to: "/shop/wishlist", label: "Wishlist", icon: Heart },
  { to: "/support", label: "Support", icon: HelpCircle },
];

const NotFound = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = searchQuery.trim();
    if (!cleaned) {
      navigate("/shop/products");
      return;
    }
    navigate(`/shop/products?q=${encodeURIComponent(cleaned)}`);
  };

  return (
    <div className="relative min-h-[100dvh] w-full flex items-center justify-center px-3 py-6 sm:px-6 sm:py-10 text-[#3E2329] font-['Quicksand',sans-serif] overflow-x-clip selection:bg-[#E79BB4] selection:text-[#3E2329]">
      <AbstractCuteBackground />

      {/* Warm Dusty-Rose Atmospheric Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-br from-[#F7D7E3]/85 via-[#F2C7D7]/75 to-[#EAB5C9]/85"
      />

      {/* Ambient Berry Glow Orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-24 -left-24 z-0 size-72 rounded-full bg-[#D97A9B]/30 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -bottom-24 -right-24 z-0 size-72 rounded-full bg-[#A63A5D]/25 blur-3xl"
      />

      {/* Main Boutique 404 Card */}
      <main className="relative z-10 w-full max-w-xl overflow-hidden rounded-[2rem] sm:rounded-[2.5rem] border border-[#E6B2C3] bg-[#FFF6F9]/94 shadow-[0_24px_60px_rgba(130,36,70,0.2)] ring-1 ring-white/80 backdrop-blur-xl">
        {/* Top Plum-Berry Couture Accent Ribbon */}
        <div
          aria-hidden="true"
          className="h-1.5 w-full bg-gradient-to-r from-[#4A1F2E] via-[#B53F66] to-[#E07A9E]"
        />

        <div className="px-4 py-6 sm:px-9 sm:py-8 text-center flex flex-col items-center">
          {/* Interactive Yarn Animation */}
          <CuteYarn404 />

          {/* Copy */}
          <h1 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold tracking-tight text-[#3E2329]">
            Oops, this stitch came undone!
          </h1>

          <p className="mt-2 max-w-md text-xs sm:text-sm font-medium leading-relaxed text-[#6E4D55]">
            Our little yarn buddy rolled off the rack and couldn&apos;t find the
            page you were looking for. It may have moved or sold out.
          </p>

          {/* Subtle Attempted Path Pill */}
          {pathname && pathname !== "/" && (
            <div className="mt-3 max-w-full inline-flex items-center gap-1.5 rounded-full border border-[#E6B2C3] bg-[#FAE8EF]/85 px-3 py-1 text-[11px] font-semibold text-[#8C3554]">
              <span className="size-1.5 rounded-full bg-[#C8557A] shrink-0" />
              <code className="truncate max-w-[230px] sm:max-w-xs font-mono text-[10px] sm:text-[11px]">
                {pathname}
              </code>
            </div>
          )}

          {/* Quick Boutique Search */}
          <form
            onSubmit={handleSearch}
            className="mt-5 w-full max-w-md relative"
          >
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9E385A]"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search dresses, shirts, kurtis..."
              aria-label="Search boutique products"
              className="w-full h-11 pl-10 pr-24 rounded-full border border-[#E2ADC0] bg-white text-xs sm:text-sm font-medium text-[#3E2329] placeholder:text-[#A47D88] shadow-xs focus:outline-none focus:border-[#C8557A] focus:ring-2 focus:ring-[#C8557A]/25 transition-all"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 px-4 py-1.5 rounded-full bg-[#46242E] hover:bg-[#321720] text-[#FFF5F8] text-xs font-bold transition-colors cursor-pointer"
            >
              Search
            </button>
          </form>

          {/* Primary Actions */}
          <div className="mt-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 w-full max-w-md">
            <Link
              to="/shop/home"
              className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-6 rounded-full bg-gradient-to-r from-[#CF5A7F] via-[#BF4A70] to-[#A63A5D] hover:from-[#BF4B70] hover:to-[#922F50] text-white text-xs sm:text-sm font-bold tracking-wide shadow-[0_10px_24px_rgba(182,66,104,0.38)] hover:-translate-y-0.5 active:scale-[0.98] transition-all"
            >
              <Home className="w-4 h-4" />
              Back to Boutique
            </Link>

            <button
              type="button"
              onClick={() => navigate(-1)}
              className="sm:flex-none inline-flex items-center justify-center gap-1.5 py-3 px-5 rounded-full bg-[#F8DCE6] hover:bg-[#F2C7D7] border border-[#E2ADC0] text-[#4A2B33] text-xs sm:text-sm font-bold active:scale-[0.98] transition-all cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 text-[#A63A5F]" />
              Go Back
            </button>
          </div>

          {/* Helpful Shortcut Pills */}
          <div className="mt-6 w-full pt-5 border-t border-dashed border-[#E3B0C1]">
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#8C5B6A] mb-2.5">
              Or jump straight to
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {QUICK_LINKS.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-[#EBC1CF] bg-[#FAE8EF]/70 hover:bg-[#F5D3DF] text-[11px] font-bold text-[#5C3640] hover:text-[#3E2329] transition-colors"
                  >
                    <Icon className="w-3.5 h-3.5 text-[#B54368] shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default NotFound;