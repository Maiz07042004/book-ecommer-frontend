import { create } from "zustand";
import { coupons, Coupon } from "@/data/coupons";

interface CouponState {
  appliedCoupon: Coupon | null;
  applyCoupon: (code: string, orderTotal: number) => { success: boolean; message: string };
  removeCoupon: () => void;
  calculateDiscount: (orderTotal: number) => number;
}

export const useCouponStore = create<CouponState>((set, get) => ({
  appliedCoupon: null,

  applyCoupon: (code: string, orderTotal: number) => {
    const coupon = coupons.find(
      (c) => c.code.toLowerCase() === code.toLowerCase() && c.isActive
    );

    if (!coupon) {
      return { success: false, message: "Mã giảm giá không tồn tại hoặc đã hết hạn" };
    }

    const now = new Date();
    const validFrom = new Date(coupon.validFrom);
    const validTo = new Date(coupon.validTo);

    if (now < validFrom || now > validTo) {
      return { success: false, message: "Mã giảm giá đã hết hạn" };
    }

    if (coupon.usedCount >= coupon.usageLimit) {
      return { success: false, message: "Mã giảm giá đã hết lượt sử dụng" };
    }

    if (orderTotal < coupon.minOrderValue) {
      return {
        success: false,
        message: `Đơn hàng tối thiểu ${new Intl.NumberFormat("vi-VN").format(coupon.minOrderValue)}đ`,
      };
    }

    set({ appliedCoupon: coupon });
    return { success: true, message: "Áp dụng mã giảm giá thành công!" };
  },

  removeCoupon: () => {
    set({ appliedCoupon: null });
  },

  calculateDiscount: (orderTotal: number) => {
    const { appliedCoupon } = get();
    if (!appliedCoupon) return 0;

    if (appliedCoupon.discountType === "percent") {
      const discount = (orderTotal * appliedCoupon.discountValue) / 100;
      return appliedCoupon.maxDiscount
        ? Math.min(discount, appliedCoupon.maxDiscount)
        : discount;
    }

    return appliedCoupon.discountValue;
  },
}));
