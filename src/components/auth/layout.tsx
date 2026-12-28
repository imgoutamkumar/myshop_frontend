import { Outlet, Link, useLocation } from "react-router-dom";
import { ArrowLeft, Heart, ShieldCheck, Sparkles, Truck } from "lucide-react";

const AuthLayout = () => {
  const { pathname } = useLocation();
  const isRegister = pathname.toLowerCase().includes("register");

  return (
    <div className="flex h-[100dvh] w-full overflow-hidden bg-[#F3C9D8] font-['Quicksand',sans-serif] text-[#3E2329] selection:bg-[#E79BB4] selection:text-[#3E2329]">
      {/* LEFT PANEL: Editorial Fashion Showcase (Desktop) */}
      <aside className="relative hidden h-full w-[48%] overflow-hidden border-r border-[#E4AEBF]/70 lg:flex xl:w-1/2">
        {/* Background Fashion Visual */}
        <img
          src="https://i.pinimg.com/1200x/9c/19/91/9c199105111bb4ff5e142d01f65474db.jpg"
          alt="PikaPika boutique editorial look"
          className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-1000 ease-out hover:scale-105"
        />

        {/* Deep Plum-Cocoa & Berry Editorial Scrim */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#281119]/95 via-[#3F1B27]/50 to-[#281119]/25"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-tr from-[#B54368]/30 via-transparent to-[#E89EB5]/15"
        />

        {/* Top Bar: Calligraphy Brand Logo + Back to Boutique */}
        <div className="relative z-10 flex w-full flex-col justify-between p-10 xl:p-12">
          <div className="flex items-center justify-between gap-4">
            <Link
              to="/shop/home"
              className="group inline-flex items-center gap-3 text-white focus:outline-none"
            >
              <span
                className="text-4xl tracking-wide text-[#FFF5F8] drop-shadow-[0_4px_14px_rgba(40,17,25,0.55)] transition-transform duration-300 group-hover:scale-105 xl:text-5xl"
                style={{
                  fontFamily:
                    "'Dancing Script', 'Brush Script MT', 'Caveat', cursive",
                }}
              >
                PikaPika
              </span>
              <span className="rounded-full border border-white/25 bg-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[#FFE6EE] backdrop-blur-md">
                ✿ atelier
              </span>
            </Link>

            <Link
              to="/shop/home"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#2B121B]/45 px-4 py-2 text-xs font-semibold text-[#FFF0F5] backdrop-blur-md transition-all hover:bg-[#FFF5F8] hover:text-[#3E2329]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Shop
            </Link>
          </div>

          {/* Bottom Editorial Content & Boutique Perks */}
          <div className="flex flex-col gap-5 text-white">
            <div className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#F4B4C9]/35 bg-[#4A2030]/60 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-widest text-[#FFDCE8] backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-[#F7C97E]" />
              {isRegister ? "New Member Atelier" : "Cozy Wardrobe Access"}
            </div>

            <div className="space-y-2.5">
              <h2 className="font-serif text-4xl font-semibold leading-[1.12] tracking-tight text-[#FFF8FA] drop-shadow-md xl:text-5xl">
                {isRegister
                  ? "Stitched softly for your everyday story."
                  : "Welcome back to your cozy corner."}
              </h2>
              <p className="max-w-md text-sm font-medium leading-relaxed text-[#F9DCE6]/90 drop-shadow sm:text-base">
                {isRegister
                  ? "Create your account to unlock saved wishlists, faster checkout, and early access to small-batch drops."
                  : "Track your orders, revisit your favorite pieces, and pick up right where you left off."}
              </p>
            </div>

            {/* Glassmorphic Boutique Perks Strip */}
            <div className="mt-1 grid max-w-md grid-cols-3 gap-2.5 rounded-3xl border border-white/20 bg-[#2E131D]/45 p-3 backdrop-blur-md">
              <div className="flex flex-col items-center gap-1 rounded-2xl bg-white/8 px-2 py-2.5 text-center">
                <Heart className="h-4 w-4 text-[#FF9EB8]" />
                <span className="text-[11px] font-semibold text-[#FFF0F5]">
                  Saved Picks
                </span>
              </div>
              <div className="flex flex-col items-center gap-1 rounded-2xl bg-white/8 px-2 py-2.5 text-center">
                <Truck className="h-4 w-4 text-[#FF9EB8]" />
                <span className="text-[11px] font-semibold text-[#FFF0F5]">
                  Fast Delivery
                </span>
              </div>
              <div className="flex flex-col items-center gap-1 rounded-2xl bg-white/8 px-2 py-2.5 text-center">
                <ShieldCheck className="h-4 w-4 text-[#FF9EB8]" />
                <span className="text-[11px] font-semibold text-[#FFF0F5]">
                  Easy Returns
                </span>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* RIGHT PANEL: Fixed Dusty-Rose Backdrop + Scrollable Form Region */}
      <div className="relative flex h-full flex-1 overflow-hidden">
        {/* Locked Atmospheric Backdrop (stays stationary while form scrolls) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-br from-[#F7D7E3] via-[#F2C7D7] to-[#E9B3C8]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 z-0 h-80 w-80 rounded-full bg-[#D97A9B]/35 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 z-0 h-80 w-80 rounded-full bg-[#B54B70]/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 opacity-[5%] mix-blend-multiply"
        >
          <img
            src="https://i.pinimg.com/1200x/8f/8e/76/8f8e76542303859ea8cbb2b3ce5d707c.jpg"
            alt=""
            className="h-full w-full object-cover object-center"
          />
        </div>

        {/* Scrollable Content Column */}
        <div className="relative z-10 flex h-full w-full flex-col overflow-y-auto px-4 py-5 sm:px-8 sm:py-8 lg:px-10">
          {/* Mobile Brand Header (hidden on desktop where left panel shows it) */}
          <header className="mb-4 flex w-full max-w-lg items-center justify-between self-center lg:hidden">
            <Link
              to="/shop/home"
              className="text-3xl text-[#3E2329] drop-shadow-xs"
              style={{
                fontFamily:
                  "'Dancing Script', 'Brush Script MT', 'Caveat', cursive",
              }}
            >
              PikaPika
            </Link>
            <Link
              to="/shop/home"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E2ADC0] bg-[#FFF5F8]/90 px-3.5 py-1.5 text-xs font-semibold text-[#6E4450] shadow-xs transition-colors hover:bg-[#F8DCE6]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Shop
            </Link>
          </header>

          {/* Safe Vertical Centering via `my-auto` (never clips top on short viewports) */}
          <main className="my-auto flex w-full max-w-lg flex-col self-center py-4">
            <div className="animate-in fade-in zoom-in-95 duration-500">
              <Outlet />
            </div>
          </main>

          {/* Subtle Boutique Footer */}
          <footer className="mt-4 flex w-full max-w-lg flex-wrap items-center justify-center gap-x-3 gap-y-1 self-center pt-2 pb-2 text-xs font-semibold text-[#754E59] sm:text-sm">
            <Link
              to="/forgot-password"
              className="transition-colors hover:text-[#3E2329] hover:underline"
            >
              Forgot password?
            </Link>
            <span aria-hidden="true" className="text-[#C78EA1]">
              •
            </span>
            <Link
              to="/support"
              className="transition-colors hover:text-[#3E2329] hover:underline"
            >
              Need help?
            </Link>
            <span aria-hidden="true" className="text-[#C78EA1]">
              •
            </span>
            <Link
              to="/shop/home"
              className="transition-colors hover:text-[#3E2329] hover:underline"
            >
              Browse Boutique
            </Link>
          </footer>
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;