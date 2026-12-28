export type FitFeedback = "Runs Small" | "True to Size" | "Runs Large";

export interface ReviewRecord {
  id: string;
  orderId: string;
  productId: string;
  variantId?: string;
  productName: string;
  productVariant: string;
  productImg: string;
  rating: number;
  fit: FitFeedback;
  title: string;
  comment: string;
  date: string;
  helpfulCount: number;
  verifiedPurchase: boolean;
}

export interface PendingReviewItem {
  orderId: string;
  productId: string;
  variantId?: string;
  productName: string;
  productVariant: string;
  productImg: string;
  deliveredDate: string;
}

export interface ReviewFormPayload {
  rating: number;
  fit: FitFeedback;
  title: string;
  comment: string;
}

export const FIT_OPTIONS: FitFeedback[] = [
  "Runs Small",
  "True to Size",
  "Runs Large",
];

// Replace with RTK Query responses once connected to Go backend
export const MOCK_PENDING_REVIEWS: PendingReviewItem[] = [
  {
    orderId: "ORD-9823",
    productId: "p3",
    variantId: "v3_light_blue_32",
    productName: "Levi's 511 Comfort Stretch Jeans",
    productVariant: "Light Blue · Size 32",
    productImg:
      "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=300&q=80",
    deliveredDate: "17 Dec 2026",
  },
  {
    orderId: "ORD-9790",
    productId: "p4",
    variantId: "v4_white_s",
    productName: "Zara Soft Ribbed Knit Top",
    productVariant: "White · Size S",
    productImg:
      "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=300&q=80",
    deliveredDate: "12 Dec 2026",
  },
];

export const MOCK_REVIEWS: ReviewRecord[] = [
  {
    id: "rev-101",
    orderId: "ORD-9711",
    productId: "p1",
    variantId: "v1_red_m",
    productName: "Roadster Checked Everyday Overshirt",
    productVariant: "Red · Size M",
    productImg:
      "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=300&q=80",
    rating: 5,
    fit: "True to Size",
    title: "Super soft fabric & crisp stitching",
    comment:
      "Wore it twice already—the brushed cotton feels breathable all day and the shoulder drape sits really clean.",
    date: "08 Dec 2026",
    helpfulCount: 14,
    verifiedPurchase: true,
  },
  {
    id: "rev-102",
    orderId: "ORD-9614",
    productId: "p2",
    variantId: "v2_yellow_m",
    productName: "H&M Floral Breeze Summer Dress",
    productVariant: "Yellow · Size M",
    productImg:
      "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=300&q=80",
    rating: 4,
    fit: "Runs Small",
    title: "Dreamy drape, consider sizing up",
    comment:
      "Gorgeous color and soft cotton lining with hidden pockets. Waist smocking is slightly snug, so size up if in between.",
    date: "29 Nov 2026",
    helpfulCount: 9,
    verifiedPurchase: true,
  },
];