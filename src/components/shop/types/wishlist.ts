export interface WishlistItem {
  id: string;
  productId: string;
  variantId?: string;
  name: string;
  brand: string;
  category: string;
  price: number;
  originalPrice: number;
  /** Optional drop amount since item was wishlisted */
  priceDropAmount?: number;
  inStock: boolean;
  stockCount: number;
  selectedSize: string;
  availableSizes: string[];
  color: string;
  img: string;
  addedAt: string;
}

export function getDiscountPercent(price: number, originalPrice: number): number {
  if (originalPrice <= price || originalPrice <= 0) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

// Replace with your RTK Query response once connected to Go backend
export const MOCK_WISHLIST: WishlistItem[] = [
  {
    id: "wl-1",
    productId: "p8",
    variantId: "v8_blue_28",
    name: "Mango High-Waist Retro Flared Jeans",
    brand: "Mango",
    category: "Denim",
    price: 2899,
    originalPrice: 3625,
    priceDropAmount: 300,
    inStock: true,
    stockCount: 14,
    selectedSize: "28",
    availableSizes: ["26", "28", "30", "32"],
    color: "Blue",
    img: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=600&q=85",
    addedAt: "25 Dec 2026",
  },
  {
    id: "wl-2",
    productId: "p2",
    variantId: "v2_yellow_s",
    name: "H&M Floral Breeze Summer Dress",
    brand: "H&M",
    category: "Dresses",
    price: 1999,
    originalPrice: 2220,
    inStock: true,
    stockCount: 3,
    selectedSize: "S",
    availableSizes: ["XS", "S", "M", "L"],
    color: "Yellow",
    img: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=600&q=85",
    addedAt: "24 Dec 2026",
  },
  {
    id: "wl-3",
    productId: "p6",
    variantId: "v6_pink_m",
    name: "Biba Blossom Embroidered Kurti",
    brand: "Biba",
    category: "Ethnic Wear",
    price: 1499,
    originalPrice: 1999,
    inStock: false,
    stockCount: 0,
    selectedSize: "M",
    availableSizes: ["S", "M", "L", "XL"],
    color: "Pink",
    img: "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=600&q=85",
    addedAt: "21 Dec 2026",
  },
  {
    id: "wl-4",
    productId: "p10",
    variantId: "v10_blue",
    name: "Fabindia Handblock Cotton Saree",
    brand: "Fabindia",
    category: "Ethnic Wear",
    price: 2499,
    originalPrice: 2775,
    priceDropAmount: 200,
    inStock: true,
    stockCount: 25,
    selectedSize: "Free Size",
    availableSizes: ["Free Size"],
    color: "Blue",
    img: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=600&q=85",
    addedAt: "19 Dec 2026",
  },
  {
    id: "wl-5",
    productId: "p4",
    variantId: "v4_black_s",
    name: "Zara Soft Ribbed Knit Top",
    brand: "Zara",
    category: "Tops & Knits",
    price: 899,
    originalPrice: 899,
    inStock: false,
    stockCount: 0,
    selectedSize: "S",
    availableSizes: ["XS", "S", "M"],
    color: "Black",
    img: "https://images.unsplash.com/photo-1503341455253-b2e723bb3dbb?auto=format&fit=crop&w=600&q=85",
    addedAt: "15 Dec 2026",
  },
];