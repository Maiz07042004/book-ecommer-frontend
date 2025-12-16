export interface OrderItem {
  bookId: string;
  title: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  couponCode?: string;
  status: 'pending' | 'confirmed' | 'shipping' | 'delivered' | 'cancelled';
  paymentMethod: 'cod' | 'bank' | 'momo';
  createdAt: string;
}

export const orders: Order[] = [
  {
    id: "ORD001",
    userId: "2",
    customerName: "Nguyễn Văn A",
    customerEmail: "demo@example.com",
    customerPhone: "0912345678",
    shippingAddress: "456 Nguyễn Huệ, Q.1, TP.HCM",
    items: [
      { bookId: "1", title: "Đắc Nhân Tâm", price: 86000, quantity: 2 },
      { bookId: "2", title: "Nhà Giả Kim", price: 79000, quantity: 1 },
    ],
    subtotal: 251000,
    discount: 25100,
    shippingFee: 0,
    total: 225900,
    couponCode: "WELCOME10",
    status: "delivered",
    paymentMethod: "cod",
    createdAt: "2024-06-15",
  },
  {
    id: "ORD002",
    userId: "3",
    customerName: "Trần Thị B",
    customerEmail: "user2@example.com",
    customerPhone: "0987654321",
    shippingAddress: "789 Lê Lợi, Q.3, TP.HCM",
    items: [
      { bookId: "3", title: "Tư Duy Nhanh Và Chậm", price: 199000, quantity: 1 },
    ],
    subtotal: 199000,
    discount: 0,
    shippingFee: 30000,
    total: 229000,
    status: "shipping",
    paymentMethod: "bank",
    createdAt: "2024-06-18",
  },
  {
    id: "ORD003",
    userId: "2",
    customerName: "Nguyễn Văn A",
    customerEmail: "demo@example.com",
    customerPhone: "0912345678",
    shippingAddress: "456 Nguyễn Huệ, Q.1, TP.HCM",
    items: [
      { bookId: "4", title: "Sapiens: Lược Sử Loài Người", price: 209000, quantity: 1 },
      { bookId: "5", title: "Atomic Habits", price: 149000, quantity: 1 },
    ],
    subtotal: 358000,
    discount: 50000,
    shippingFee: 0,
    total: 308000,
    couponCode: "VIP50",
    status: "confirmed",
    paymentMethod: "momo",
    createdAt: "2024-06-20",
  },
  {
    id: "ORD004",
    userId: "4",
    customerName: "Lê Văn C",
    customerEmail: "user3@example.com",
    customerPhone: "0909876543",
    shippingAddress: "321 Hai Bà Trưng, Q.1, TP.HCM",
    items: [
      { bookId: "7", title: "Hoàng Tử Bé", price: 55000, quantity: 3 },
    ],
    subtotal: 165000,
    discount: 0,
    shippingFee: 30000,
    total: 195000,
    status: "pending",
    paymentMethod: "cod",
    createdAt: "2024-06-21",
  },
];
