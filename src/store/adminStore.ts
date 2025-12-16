import { create } from "zustand";
import { persist } from "zustand/middleware";
import { books as initialBooks, Book } from "@/data/books";
import { users as initialUsers, User } from "@/data/users";
import { orders as initialOrders, Order } from "@/data/orders";
import { coupons as initialCoupons, Coupon } from "@/data/coupons";

interface AdminState {
  books: Book[];
  users: User[];
  orders: Order[];
  coupons: Coupon[];
  
  // Books CRUD
  addBook: (book: Book) => void;
  updateBook: (id: string, book: Partial<Book>) => void;
  deleteBook: (id: string) => void;
  
  // Users CRUD
  addUser: (user: User) => void;
  updateUser: (id: string, user: Partial<User>) => void;
  deleteUser: (id: string) => void;
  
  // Orders CRUD
  addOrder: (order: Order) => void;
  updateOrder: (id: string, order: Partial<Order>) => void;
  deleteOrder: (id: string) => void;
  
  // Coupons CRUD
  addCoupon: (coupon: Coupon) => void;
  updateCoupon: (id: string, coupon: Partial<Coupon>) => void;
  deleteCoupon: (id: string) => void;
}

export const useAdminStore = create<AdminState>()(
  persist(
    (set) => ({
      books: initialBooks,
      users: initialUsers,
      orders: initialOrders,
      coupons: initialCoupons,

      // Books
      addBook: (book) =>
        set((state) => ({ books: [...state.books, book] })),
      updateBook: (id, book) =>
        set((state) => ({
          books: state.books.map((b) => (b.id === id ? { ...b, ...book } : b)),
        })),
      deleteBook: (id) =>
        set((state) => ({ books: state.books.filter((b) => b.id !== id) })),

      // Users
      addUser: (user) =>
        set((state) => ({ users: [...state.users, user] })),
      updateUser: (id, user) =>
        set((state) => ({
          users: state.users.map((u) => (u.id === id ? { ...u, ...user } : u)),
        })),
      deleteUser: (id) =>
        set((state) => ({ users: state.users.filter((u) => u.id !== id) })),

      // Orders
      addOrder: (order) =>
        set((state) => ({ orders: [...state.orders, order] })),
      updateOrder: (id, order) =>
        set((state) => ({
          orders: state.orders.map((o) => (o.id === id ? { ...o, ...order } : o)),
        })),
      deleteOrder: (id) =>
        set((state) => ({ orders: state.orders.filter((o) => o.id !== id) })),

      // Coupons
      addCoupon: (coupon) =>
        set((state) => ({ coupons: [...state.coupons, coupon] })),
      updateCoupon: (id, coupon) =>
        set((state) => ({
          coupons: state.coupons.map((c) => (c.id === id ? { ...c, ...coupon } : c)),
        })),
      deleteCoupon: (id) =>
        set((state) => ({ coupons: state.coupons.filter((c) => c.id !== id) })),
    }),
    {
      name: "admin-storage",
    }
  )
);
