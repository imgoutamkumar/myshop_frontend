export type AddressLabel = "Home" | "Work" | "Other";

export interface AddressRecord {
  id: string;
  label: AddressLabel;
  recipientName: string;
  phone: string;
  alternatePhone?: string;
  street: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

export type AddressFormValues = Omit<AddressRecord, "id">;

export const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
] as const;

/** Indian PIN codes are 6 digits and never start with 0 */
export const isValidIndianPincode = (pin: string) =>
  /^[1-9]\d{5}$/.test(pin.trim());

/** Indian 10-digit mobile numbers start with 6, 7, 8, or 9 */
export const isValidIndianPhone = (phone: string) =>
  /^[6-9]\d{9}$/.test(phone.trim());

/** Lightweight 2-digit India Post circle hint to auto-select State on valid pincode */
export function inferStateFromPincode(pin: string): string | null {
  if (!isValidIndianPincode(pin)) return null;
  const prefix = Number(pin.slice(0, 2));

  if (prefix === 11) return "Delhi";
  if (prefix >= 12 && prefix <= 13) return "Haryana";
  if (prefix >= 14 && prefix <= 16) return "Punjab";
  if (prefix === 17) return "Himachal Pradesh";
  if (prefix >= 18 && prefix <= 19) return "Jammu and Kashmir";
  if (prefix >= 20 && prefix <= 28) return "Uttar Pradesh";
  if (prefix >= 30 && prefix <= 34) return "Rajasthan";
  if (prefix >= 36 && prefix <= 39) return "Gujarat";
  if (prefix >= 40 && prefix <= 44) return "Maharashtra";
  if (prefix >= 45 && prefix <= 48) return "Madhya Pradesh";
  if (prefix === 49) return "Chhattisgarh";
  if (prefix >= 50 && prefix <= 50) return "Telangana";
  if (prefix >= 51 && prefix <= 53) return "Andhra Pradesh";
  if (prefix >= 56 && prefix <= 59) return "Karnataka";
  if (prefix >= 60 && prefix <= 64) return "Tamil Nadu";
  if (prefix >= 67 && prefix <= 69) return "Kerala";
  if (prefix >= 70 && prefix <= 74) return "West Bengal";
  if (prefix >= 75 && prefix <= 77) return "Odisha";
  if (prefix === 78) return "Assam";
  if (prefix >= 80 && prefix <= 85) {
    // 81–83 mostly Jharkhand (e.g., 834001 Ranchi, 831001 Jamshedpur, 826001 Dhanbad)
    return prefix >= 81 && prefix <= 83 ? "Jharkhand" : "Bihar";
  }
  return null;
}

// Replace with your RTK Query response once connected to Go backend
export const MOCK_ADDRESSES: AddressRecord[] = [
  {
    id: "addr-1",
    label: "Home",
    recipientName: "Goutam Kumar",
    phone: "9876543210",
    street: "Flat 302, Rose Garden Residency, Main Road",
    landmark: "Near Albert Ekka Chowk",
    city: "Ranchi",
    state: "Jharkhand",
    pincode: "834001",
    isDefault: true,
  },
  {
    id: "addr-2",
    label: "Work",
    recipientName: "Goutam Kumar",
    phone: "9876543210",
    alternatePhone: "9123456780",
    street: "2nd Floor, Tech Park Plaza, Harmu Bypass",
    landmark: "Opposite Harmu Ground",
    city: "Ranchi",
    state: "Jharkhand",
    pincode: "834002",
    isDefault: false,
  },
];