// Order Types
export const OrderStatus = {
  PENDING: "pending",
  APPROVED: "approved",
  REJECTED: "rejected",
  SHIPPING: "shipping",
  DELIVERED: "delivered",
  CANCELLED: "cancelled",
} as const;

export type OrderStatusType = (typeof OrderStatus)[keyof typeof OrderStatus];

export interface OrderItem {
  id: string;
  orderId: string;
  bookId: string;
  title: string;
  image?: string | null;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  userId: string;
  addressId: string;
  orderStatus: OrderStatusType;
  subtotal: number;
  discount: number;
  totalPrice: number;
  couponId?: string | null;
  couponCode?: string | null;
  rejectionReason?: string | null;
  shippedAt?: string | null;
  deliveredAt?: string | null;
  createdAt: string;
  updatedAt: string;
  items?: OrderItem[];
}

export interface CreateOrderDTO {
  addressId: string;
  couponReservationId?: string;
}

export interface OrderListResponse {
  orders: Order[];
  total: number;
  page: number;
  limit: number;
}
