import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useAuthStore } from "@/store/authStore";
import { orderApi } from "@/api/orderApi";
import type { Order } from "@/types/order";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Package,
  Calendar,
  MapPin,
  CreditCard,
  XCircle,
  Loader2,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";

export default function Orders() {
  const { isAuthenticated } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  // Fetch orders from API
  useEffect(() => {
    const fetchOrders = async () => {
      if (!isAuthenticated) return;

      try {
        setLoading(true);
        const response = await orderApi.listMyOrders();
        setOrders(response); // API returns Order[] directly
      } catch (error) {
        console.error("Error fetching orders:", error);
        toast.error("Không thể tải đơn hàng");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [isAuthenticated]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(price);
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-500/20 text-yellow-700 border-yellow-500/30";
      case "approved":
        return "bg-blue-500/20 text-blue-700 border-blue-500/30";
      case "shipping":
        return "bg-purple-500/20 text-purple-700 border-purple-500/30";
      case "delivered":
        return "bg-green-500/20 text-green-700 border-green-500/30";
      case "cancelled":
      case "rejected":
        return "bg-red-500/20 text-red-700 border-red-500/30";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "pending":
        return "Chờ xác nhận";
      case "approved":
        return "Đã xác nhận";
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

  const handleCancelOrder = async (orderId: string) => {
    try {
      setCancellingId(orderId);
      await orderApi.cancel(orderId);
      // Update local state
      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId
            ? { ...order, orderStatus: "cancelled" as const }
            : order
        )
      );
      toast.success("Đơn hàng đã được hủy thành công");
    } catch (error) {
      console.error("Error cancelling order:", error);
      toast.error("Không thể hủy đơn hàng");
    } finally {
      setCancellingId(null);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header showSearch={false} />
        <main className="flex-1 container mx-auto px-4 py-16 text-center">
          <Package className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <h1 className="text-2xl font-display font-bold mb-2">
            Vui lòng đăng nhập
          </h1>
          <p className="text-muted-foreground mb-6">
            Bạn cần đăng nhập để xem đơn hàng của mình
          </p>
          <Link to="/login">
            <Button>Đăng nhập</Button>
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header showSearch={false} />
        <main className="flex-1 container mx-auto px-4 py-16 text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
          <p className="text-muted-foreground mt-4">Đang tải đơn hàng...</p>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header showSearch={false} />
      <main className="flex-1 container mx-auto px-4 py-8">
        <h1 className="text-3xl font-display font-bold mb-8">
          Đơn hàng của tôi
        </h1>

        {orders.length === 0 ? (
          <div className="text-center py-16">
            <Package className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">Chưa có đơn hàng nào</h2>
            <p className="text-muted-foreground mb-6">
              Hãy khám phá và mua sắm những cuốn sách yêu thích
            </p>
            <Link to="/">
              <Button>Mua sắm ngay</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <Link key={order.id} to={`/orders/${order.id}`} className="block">
                <Card className="overflow-hidden hover:shadow-md transition-shadow cursor-pointer">
                  <CardHeader className="bg-muted/50">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      <div className="space-y-1">
                        <CardTitle className="text-lg">
                          Đơn hàng #{order.id.slice(0, 8).toUpperCase()}
                        </CardTitle>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Calendar className="h-4 w-4" />
                          {new Date(order.createdAt).toLocaleDateString(
                            "vi-VN",
                            {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            }
                          )}
                        </div>
                      </div>
                      <Badge className={getStatusStyle(order.orderStatus)}>
                        {getStatusLabel(order.orderStatus)}
                      </Badge>
                      <div className="flex items-center gap-3">
                        <Badge className={getStatusStyle(order.orderStatus)}>
                          {getStatusLabel(order.orderStatus)}
                        </Badge>
                        {order.orderStatus === "pending" && (
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="outline"
                                size="sm"
                                className="text-destructive hover:text-destructive"
                              >
                                <XCircle className="h-4 w-4 mr-1" />
                                Hủy đơn
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>
                                  Xác nhận hủy đơn hàng
                                </AlertDialogTitle>
                                <AlertDialogDescription>
                                  Bạn có chắc chắn muốn hủy đơn hàng #{order.id}
                                  ? Hành động này không thể hoàn tác.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Không</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleCancelOrder(order.id)}
                                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                >
                                  Hủy đơn hàng
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-6">
                    {/* Items */}
                    {order.items && order.items.length > 0 && (
                      <div className="space-y-4 mb-6">
                        {order.items.map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center gap-4"
                          >
                            {item.image && (
                              <img
                                src={item.image}
                                alt={item.title}
                                className="w-12 h-16 object-cover rounded"
                              />
                            )}
                            <div className="flex-1">
                              <p className="font-medium">{item.title}</p>
                              <p className="text-sm text-muted-foreground">
                                {formatPrice(item.price)} x {item.quantity}
                              </p>
                            </div>
                            <p className="font-semibold">
                              {formatPrice(item.price * item.quantity)}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Rejection reason if rejected */}
                    {order.orderStatus === "rejected" &&
                      order.rejectionReason && (
                        <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
                          <p className="text-sm text-red-700">
                            <strong>Lý do từ chối:</strong>{" "}
                            {order.rejectionReason}
                          </p>
                        </div>
                      )}

                    {/* Coupon info */}
                    {order.couponCode && (
                      <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-4">
                        <p className="text-sm text-green-700">
                          Mã giảm giá: <strong>{order.couponCode}</strong>
                        </p>
                      </div>
                    )}

                    {/* Total */}
                    <div className="pt-4 border-t border-border">
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-muted-foreground">Tạm tính:</span>
                        <span>{formatPrice(order.subtotal)}</span>
                      </div>
                      {order.discount > 0 && (
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-muted-foreground">
                            Giảm giá:
                          </span>
                          <span className="text-green-600">
                            -{formatPrice(order.discount)}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between font-bold text-lg mt-2">
                        <span>Tổng cộng:</span>
                        <span className="text-primary">
                          {formatPrice(order.totalPrice)}
                        </span>
                      </div>
                    </div>

                    {/* Shipped/Delivered dates */}
                    {order.shippedAt && (
                      <p className="text-sm text-muted-foreground mt-4">
                        Ngày giao hàng:{" "}
                        {new Date(order.shippedAt).toLocaleDateString("vi-VN")}
                      </p>
                    )}
                    {order.deliveredAt && (
                      <p className="text-sm text-muted-foreground">
                        Ngày nhận hàng:{" "}
                        {new Date(order.deliveredAt).toLocaleDateString(
                          "vi-VN"
                        )}
                      </p>
                    )}
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
