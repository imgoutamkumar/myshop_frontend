import { Link } from "react-router-dom";
import {
  CheckCircle2,
  MapPin,
  Package,
  ShoppingBag,
  Sparkles,
  Truck,
} from "lucide-react";
import { formatINR } from "@/components/shop/types/order";
import type { PlacedOrderSummary } from "@/components/shop/types/checkout";

interface OrderSuccessViewProps {
  order: PlacedOrderSummary;
}

const OrderSuccessView = ({ order }: OrderSuccessViewProps) => {
  return (
    <section className="max-w-xl mx-auto rounded-3xl sm:rounded-[2.25rem] border border-[#E8B7C7] bg-[#FFF6F9]/95 backdrop-blur-md shadow-[0_20px_50px_rgba(166,64,98,0.18)] overflow-hidden animate-in fade-in zoom-in-95 duration-300">
      {/* Celebratory Plum-Berry Header */}
      <div className="bg-gradient-to-br from-[#461D2C] via-[#8A2C4D] to-[#C8557A] px-5 py-7 sm:p-8 text-center text-white space-y-2">
        <div className="mx-auto size-14 rounded-full bg-white/15 border border-white/30 flex items-center justify-center shadow-md">
          <CheckCircle2 className="w-8 h-8 text-[#FFE6EE]" />
        </div>
        <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-white/15 text-[10px] font-bold uppercase tracking-widest text-[#FFE6EE]">
          <Sparkles className="w-3 h-3 text-[#F7C97E]" />
          Order Confirmed
        </span>
        <h1 className="text-2xl sm:text-3xl font-serif font-semibold">
          Thank you, {order.address.recipientName.split(" ")[0]}!
        </h1>
        <p className="text-xs sm:text-sm text-[#FFE6EE]/90">
          Order <strong className="tracking-wide">{order.orderId}</strong> is
          confirmed and being routed to the nearest fulfillment warehouse.
        </p>
      </div>

      {/* Confirmation Details */}
      <div className="p-4 sm:p-6 space-y-3.5">
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl bg-[#FAE8EF]/75 border border-[#EBC1CF] p-3">
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#8C5B6A]">
              <Truck className="w-3 h-3 text-[#B54368]" />
              Estimated Delivery
            </span>
            <p className="text-xs sm:text-sm font-bold text-[#3E2329] mt-0.5">
              {order.etaText}
            </p>
          </div>
          <div className="rounded-2xl bg-[#FAE8EF]/75 border border-[#EBC1CF] p-3">
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#8C5B6A]">
              <Package className="w-3 h-3 text-[#B54368]" />
              Payment
            </span>
            <p className="text-xs sm:text-sm font-bold text-[#3E2329] mt-0.5">
              {order.paymentLabel} · {formatINR(order.totalPaid)}
            </p>
          </div>
        </div>

        {/* Shipping Destination */}
        <div className="rounded-2xl border border-[#E6B2C3] bg-white/85 p-3.5 flex items-start gap-2.5">
          <MapPin className="w-4 h-4 text-[#B54368] shrink-0 mt-0.5" />
          <div className="min-w-0">
            <p className="text-xs font-bold text-[#3E2329]">
              Delivering to {order.address.recipientName} ({order.address.label})
            </p>
            <p className="text-[11px] text-[#6E4D55] leading-snug mt-0.5">
              {order.address.street}
              {order.address.landmark ? `, ${order.address.landmark}` : ""},{" "}
              {order.address.city}, {order.address.state} —{" "}
              {order.address.pincode}
            </p>
            <p className="text-[11px] font-semibold text-[#754E59] mt-0.5">
              +91 {order.address.phone}
            </p>
          </div>
        </div>

        {/* Mini Items Strip */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
          {order.items.map((item) => (
            <div
              key={item.id}
              className="shrink-0 flex items-center gap-2 rounded-xl border border-[#E6B2C3] bg-white/90 pr-3 p-1.5"
            >
              <img
                src={item.img}
                alt={item.name}
                className="size-10 rounded-lg object-cover"
              />
              <div>
                <p className="text-[11px] font-bold text-[#3E2329] max-w-[130px] truncate">
                  {item.name}
                </p>
                <p className="text-[10px] text-[#754E59]">
                  {item.size} · Qty {item.qty}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Next Actions */}
        <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
          <Link
            to="/shop/orders"
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-3 rounded-full bg-gradient-to-r from-[#CF5A7F] via-[#BF4A70] to-[#A63A5D] text-white text-xs sm:text-sm font-bold shadow-md"
          >
            <Package className="w-4 h-4" />
            Track Order
          </Link>
          <Link
            to="/shop"
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-3 rounded-full bg-[#F8DCE6] hover:bg-[#F2C7D7] border border-[#E2ADC0] text-[#4A2B33] text-xs sm:text-sm font-bold transition-colors"
          >
            <ShoppingBag className="w-4 h-4 text-[#A63A5F]" />
            Continue Shopping
          </Link>
        </div>
      </div>
    </section>
  );
};

export default OrderSuccessView;