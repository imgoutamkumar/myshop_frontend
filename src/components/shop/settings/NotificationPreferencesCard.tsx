import { useState } from "react";
import { Bell } from "lucide-react";

interface NotificationState {
  orderUpdates: boolean;
  smsDelivery: boolean;
  restockAlerts: boolean;
  promotions: boolean;
}

interface NotificationPreferencesCardProps {
  onNotify: (message: string, tone?: "success" | "info") => void;
}

const PREF_ITEMS: {
  key: keyof NotificationState;
  title: string;
  desc: string;
}[] = [
  {
    key: "orderUpdates",
    title: "Order & Invoice Emails",
    desc: "Confirmations, dispatch notices & refund slips",
  },
  {
    key: "smsDelivery",
    title: "SMS / WhatsApp Delivery Alerts",
    desc: "Out-for-delivery updates & reverse pickup OTPs",
  },
  {
    key: "restockAlerts",
    title: "Wishlist Restocks & Price Drops",
    desc: "Get notified when saved pieces return or drop in price",
  },
  {
    key: "promotions",
    title: "Cozy Drops & Exclusive Coupons",
    desc: "Early access to small-batch launches & seasonal sales",
  },
];

const NotificationPreferencesCard = ({
  onNotify,
}: NotificationPreferencesCardProps) => {
  const [prefs, setPrefs] = useState<NotificationState>({
    orderUpdates: true,
    smsDelivery: true,
    restockAlerts: true,
    promotions: false,
  });

  const handleToggle = (key: keyof NotificationState, title: string) => {
    setPrefs((prev) => {
      const nextVal = !prev[key];
      // Wire RTK Query: updateNotificationPrefs({ [key]: nextVal })
      onNotify(`${title} ${nextVal ? "enabled" : "paused"}.`, "info");
      return { ...prev, [key]: nextVal };
    });
  };

  return (
    <section className="rounded-2xl sm:rounded-[1.75rem] border border-[#E8B7C7] bg-[#FFF6F9]/95 backdrop-blur-md p-3.5 sm:p-5 shadow-[0_8px_24px_rgba(166,64,98,0.11)]">
      {/* Header */}
      <div className="flex items-center gap-2.5 pb-2.5 border-b border-[#EBC1CF]/80">
        <span className="size-9 rounded-xl bg-[#FAE8EF] border border-[#E5B2C3] flex items-center justify-center shrink-0">
          <Bell className="w-4 h-4 text-[#B54368]" />
        </span>
        <div>
          <h2 className="text-sm sm:text-base font-serif font-semibold text-[#3E2329] leading-tight">
            Notification Preferences
          </h2>
          <p className="text-[11px] sm:text-xs text-[#754E59]">
            Choose which updates we send to your email & phone
          </p>
        </div>
      </div>

      {/* Grouped Switch Rows */}
      <div className="divide-y divide-dashed divide-[#EBC1CF]/90 mt-1">
        {PREF_ITEMS.map((item) => {
          const checked = prefs[item.key];
          return (
            <div
              key={item.key}
              className="flex items-center justify-between gap-3 py-2.5 sm:py-3 last:pb-0.5"
            >
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-bold text-[#3E2329]">
                  {item.title}
                </p>
                <p className="text-[11px] sm:text-xs text-[#754E59]">
                  {item.desc}
                </p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={checked}
                aria-label={item.title}
                onClick={() => handleToggle(item.key, item.title)}
                className={`relative shrink-0 w-11 h-6 rounded-full transition-colors cursor-pointer ${
                  checked ? "bg-[#C8557A]" : "bg-[#E2C2CD]"
                }`}
              >
                <span
                  className={`block size-5 rounded-full bg-white shadow-sm transform transition-transform ${
                    checked ? "translate-x-[22px]" : "translate-x-0.5"
                  }`}
                />
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default NotificationPreferencesCard;