// Cart Types
export interface CartItem {
  bookId: string;
  quantity: number;
  price: number;
  title: string;
  image?: string;
  selected: boolean;
  addedAt: string;
}

export interface AppliedCoupon {
  reservationId: string;
  couponId: string;
  code: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  maxDiscount: number | null;
  expiredAt: string;
}

export interface Cart {
  userId: string;
  items: CartItem[];
  appliedCoupon?: AppliedCoupon | null;
  updatedAt: string;
}

export interface CartTotalsItem {
  bookId: string;
  title: string;
  quantity: number;
  price: number;
  lineTotal: number;
  available: boolean;
  availableQuantity: number;
}

export interface CartTotals {
  userId: string;
  items: CartTotalsItem[];
  subtotal: number;
  discount: number;
  total: number;
  appliedCoupon: AppliedCoupon | null;
  couponReservationId: string | null;
}

export interface AddToCartDTO {
  bookId: string;
  quantity: number;
}

export interface UpdateQuantityDTO {
  quantity: number;
}

export interface ApplyCouponDTO {
  code: string;
}
