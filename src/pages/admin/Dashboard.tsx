import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { orderApi } from "@/api/orderApi";
import { bookApi } from "@/api/bookApi";
import { couponApi } from "@/api/couponApi";
import type { Order } from "@/types/order";
import {
  BookOpen,
  ShoppingCart,
  Ticket,
  TrendingUp,
  DollarSign,
  Loader2,
} from "lucide-react";

export default function Dashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [totalBooks, setTotalBooks] = useState(0);
  const [totalCoupons, setTotalCoupons] = useState(0);
  const [activeCoupons, setActiveCoupons] = useState(0);
  const [loading, setLoading] = useState(true);

  // Fetch data from APIs
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        // Fetch orders
        const ordersData = await orderApi.listAll();
        setOrders(ordersData);

        // Fetch books count
        const booksData = await bookApi.list({ limit: 1 });
        setTotalBooks(booksData.paging.total);

        // Fetch coupons
        const couponsData = await couponApi.list();
        setTotalCoupons(couponsData.length);
        setActiveCoupons(
          couponsData.filter((c) => c.status === "active").length
        );
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const totalRevenue = orders.reduce((acc, order) => acc + order.totalPrice, 0);
  const pendingOrders = orders.filter(
    (o) => o.orderStatus === "pending"
  ).length;

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(price);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("vi-VN", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-amber/20 text-amber";
      case "approved":
        return "bg-blue-500/20 text-blue-500";
      case "shipping":
        return "bg-purple-500/20 text-purple-500";
      case "delivered":
        return "bg-secondary/20 text-secondary";
      case "cancelled":
      case "rejected":
        return "bg-destructive/20 text-destructive";
      default:
        return "bg-primary/20 text-primary";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "pending":
        return "Chờ xử lý";
      case "approved":
        return "Đã duyệt";
      case "shipping":
        return "Đang giao";
      case "delivered":
        return "Đã giao";
      case "cancelled":
        return "Đã hủy";
      case "rejected":
        return "Bị từ chối";
      default:
        return status;
    }
  };

  const stats = [
    {
      icon: DollarSign,
      label: "Doanh thu",
      value: formatPrice(totalRevenue),
      color: "bg-primary/10 text-primary",
    },
    {
      icon: ShoppingCart,
      label: "Đơn hàng chờ",
      value: pendingOrders.toString(),
      color: "bg-amber/10 text-amber",
    },
    {
      icon: BookOpen,
      label: "Sách",
      value: totalBooks.toString(),
      color: "bg-primary/10 text-primary",
    },
    {
      icon: Ticket,
      label: "Mã giảm giá",
      value: `${activeCoupons}/${totalCoupons}`,
      color: "bg-secondary/10 text-secondary",
    },
    {
      icon: TrendingUp,
      label: "Tổng đơn hàng",
      value: orders.length.toString(),
      color: "bg-amber/10 text-amber",
    },
  ];

  if (loading) {
    return (
      <AdminLayout title="Dashboard" description="Đang tải...">
        <div className="flex justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Dashboard" description="Tổng quan hệ thống">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {stats.map((stat, index) => (
          <div
            key={index}
            className="bg-card rounded-xl shadow-soft p-6 animate-fade-in"
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-xl ${stat.color}`}>
                <stat.icon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
                <p className="font-display text-2xl font-bold text-foreground">
                  {stat.value}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Orders */}
      <div className="bg-card rounded-xl shadow-soft p-6">
        <h2 className="font-display text-xl font-bold mb-4">
          Đơn hàng gần đây
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                  Mã đơn
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                  Tổng tiền
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                  Trạng thái
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                  Ngày đặt
                </th>
              </tr>
            </thead>
            <tbody>
              {orders.slice(0, 5).map((order) => (
                <tr
                  key={order.id}
                  className="border-b border-border last:border-0"
                >
                  <td className="py-3 px-4 font-mono text-sm">
                    #{order.id.slice(0, 8).toUpperCase()}
                  </td>
                  <td className="py-3 px-4 text-primary font-medium">
                    {formatPrice(order.totalPrice)}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusStyle(
                        order.orderStatus
                      )}`}
                    >
                      {getStatusLabel(order.orderStatus)}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-muted-foreground text-sm">
                    {formatDate(order.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}
