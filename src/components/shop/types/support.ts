export type SupportCategory =
  | "Orders & Delivery"
  | "Returns & Refunds"
  | "Payments & UPI"
  | "Sizing & Care"
  | "Account & OTP";

export type TicketStatus = "Open" | "In Progress" | "Resolved";

export interface FaqItem {
  id: string;
  category: SupportCategory;
  question: string;
  answer: string;
  actionLabel?: string;
  actionTo?: string;
}

export interface TicketMessage {
  id: string;
  sender: "user" | "support";
  text: string;
  timestamp: string;
}

export interface SupportTicket {
  id: string;
  subject: string;
  category: SupportCategory;
  orderId?: string;
  status: TicketStatus;
  createdAt: string;
  updatedAt: string;
  messages: TicketMessage[];
}

export interface CreateTicketPayload {
  category: SupportCategory;
  orderId?: string;
  subject: string;
  message: string;
}

export const SUPPORT_CATEGORIES: SupportCategory[] = [
  "Orders & Delivery",
  "Returns & Refunds",
  "Payments & UPI",
  "Sizing & Care",
  "Account & OTP",
];

export const TICKET_STATUS_STYLES: Record<TicketStatus, string> = {
  Open: "bg-amber-100/90 text-amber-800 border-amber-300",
  "In Progress": "bg-sky-100/90 text-sky-800 border-sky-300",
  Resolved: "bg-emerald-100/90 text-emerald-800 border-emerald-300",
};

// Replace with RTK Query responses once connected to Go backend
export const MOCK_FAQS: FaqItem[] = [
  {
    id: "faq-1",
    category: "Orders & Delivery",
    question: "How fast will my order arrive?",
    answer:
      "Orders are automatically routed to the nearest fulfillment warehouse with stock. Metro and Tier-1/2 pincodes typically arrive within 2–5 business days, with live hub updates on your Orders page.",
    actionLabel: "Track My Orders",
    actionTo: "/shop/orders",
  },
  {
    id: "faq-2",
    category: "Orders & Delivery",
    question: "Can I cancel or change my delivery address after ordering?",
    answer:
      "Orders in 'Processing' status can be cancelled in one tap before warehouse dispatch. Once packed or shipped, address changes aren't possible—you can refuse delivery or request a doorstep return after arrival.",
    actionLabel: "Manage Addresses",
    actionTo: "/shop/addresses",
  },
  {
    id: "faq-3",
    category: "Returns & Refunds",
    question: "How do doorstep returns and pickup OTPs work?",
    answer:
      "You can return eligible delivered items within 7 days. Keep original tags intact and share the 4-digit Pickup OTP shown on your Returns page only when handing the parcel to our delivery partner.",
    actionLabel: "View Returns",
    actionTo: "/shop/returns",
  },
  {
    id: "faq-4",
    category: "Returns & Refunds",
    question: "When will I receive my refund?",
    answer:
      "PikaPika Store Credit is issued immediately after warehouse quality check passes. Refunds to UPI, debit/credit cards, or net banking reflect within 3–5 business days after QC approval.",
    actionLabel: "Check Store Credit",
    actionTo: "/shop/rewards",
  },
  {
    id: "faq-5",
    category: "Payments & UPI",
    question: "My UPI payment failed but money was debited—what now?",
    answer:
      "Failed UPI or card debits are auto-reversed by your bank within 24–72 hours. If the order doesn't appear under My Orders within 15 minutes, raise a ticket with your UPI UTR reference number.",
  },
  {
    id: "faq-6",
    category: "Payments & UPI",
    question: "Is Cash on Delivery (COD) available at my pincode?",
    answer:
      "COD is available across most serviceable Indian pincodes for orders up to ₹5,000, provided your 10-digit mobile number is OTP-verified in Settings.",
    actionLabel: "Verify Mobile",
    actionTo: "/shop/settings",
  },
  {
    id: "faq-7",
    category: "Sizing & Care",
    question: "What if the size doesn't fit as expected?",
    answer:
      "Check the 'Fit' tags left by verified buyers in product reviews. If a piece runs snug or loose, initiate a hassle-free return within 7 days and reorder your preferred size using instant Store Credit.",
  },
  {
    id: "faq-8",
    category: "Account & OTP",
    question: "I'm not receiving my mobile verification OTP",
    answer:
      "Make sure your 10-digit number starts with 6–9 and DND isn't blocking transactional SMS. Wait 30 seconds and tap 'Resend OTP' in Security & Settings.",
    actionLabel: "Open Settings",
    actionTo: "/shop/settings",
  },
];

export const MOCK_TICKETS: SupportTicket[] = [
  {
    id: "TKT-4092",
    subject: "Requesting morning delivery slot for ORD-9841",
    category: "Orders & Delivery",
    orderId: "ORD-9841",
    status: "In Progress",
    createdAt: "27 Dec 2026",
    updatedAt: "Today, 11:15 AM",
    messages: [
      {
        id: "m1",
        sender: "user",
        text: "Hi team, I won't be home after 5 PM today. Could the delivery partner deliver ORD-9841 before 4 PM?",
        timestamp: "27 Dec, 08:20 PM",
      },
      {
        id: "m2",
        sender: "support",
        text: "Hi! We've shared your preferred delivery window (before 4 PM) with the Ranchi Local Hub partner. They will call you 15 minutes prior to arrival.",
        timestamp: "Today, 11:15 AM",
      },
    ],
  },
  {
    id: "TKT-3984",
    subject: "Store credit confirmation for return RET-2041",
    category: "Returns & Refunds",
    orderId: "ORD-9650",
    status: "Resolved",
    createdAt: "20 Dec 2026",
    updatedAt: "20 Dec 2026",
    messages: [
      {
        id: "m3",
        sender: "user",
        text: "Checking if ₹1,499 store credit has been added after my kurti pickup.",
        timestamp: "20 Dec, 11:05 AM",
      },
      {
        id: "m4",
        sender: "support",
        text: "Confirmed! ₹1,499 has been credited to your PikaPika Wallet (Ref: PKP-CR-884120) and is ready to redeem at checkout.",
        timestamp: "20 Dec, 11:18 AM",
      },
    ],
  },
];