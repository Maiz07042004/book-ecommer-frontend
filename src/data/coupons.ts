export interface Coupon {
  id: string;
  code: string;
  discountType: 'percent' | 'fixed';
  discountValue: number;
  minOrderValue: number;
  maxDiscount?: number;
  usageLimit: number;
  usedCount: number;
  validFrom: string;
  validTo: string;
  isActive: boolean;
}

export const coupons: Coupon[] = [
  {
    id: "1",
    code: "WELCOME10",
    discountType: "percent",
    discountValue: 10,
    minOrderValue: 100000,
    maxDiscount: 50000,
    usageLimit: 1000,
    usedCount: 245,
    validFrom: "2024-01-01",
    validTo: "2025-12-31",
    isActive: true,
  },
  {
    id: "2",
    code: "FREESHIP",
    discountType: "fixed",
    discountValue: 30000,
    minOrderValue: 200000,
    usageLimit: 500,
    usedCount: 120,
    validFrom: "2024-01-01",
    validTo: "2025-06-30",
    isActive: true,
  },
  {
    id: "3",
    code: "SALE20",
    discountType: "percent",
    discountValue: 20,
    minOrderValue: 300000,
    maxDiscount: 100000,
    usageLimit: 200,
    usedCount: 89,
    validFrom: "2024-06-01",
    validTo: "2025-12-31",
    isActive: true,
  },
  {
    id: "4",
    code: "VIP50",
    discountType: "fixed",
    discountValue: 50000,
    minOrderValue: 500000,
    usageLimit: 100,
    usedCount: 45,
    validFrom: "2024-01-01",
    validTo: "2025-12-31",
    isActive: false,
  },
];
