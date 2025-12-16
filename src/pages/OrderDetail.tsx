import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useAuthStore } from "@/store/authStore";
import { orderApi } from "@/api/orderApi";
import { addressApi } from "@/api/authApi";
import type { Order } from "@/types/order";
import type { UserAddress } from "@/types/user";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Package,
  Calendar,
  MapPin,
  ArrowLeft,
  Loader2,
  XCircle,
} from "lucide-react";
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

export default function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const [order, setOrder] = useState<Order | null>(null);
  const [address, setAddress] = useState<UserAddress | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  // Fetch order detail from API
  useEffect(() => {
    const fetchOrderDetail = async () => {
      if (!id || !isAuthenticated) return;

      try {
        setLoading(true);
        const orderData = await orderApi.get(id);
        setOrder(orderData);

        // Fetch address if exists
        if (orderData.addressId) {
          try {
            const addressData = await addressApi.get(orderData.addressId);
            console.log(addressData);
            setAddress(addressData);
          } catch (err) {
            console.error("Error fetching address:", err);
          }
        }
      } catch (error) {
        console.error("Error fetching order:", error);
        toast.error("Không thể tải thông tin đơn hàng");
        navigate("/orders");
      } finally {
        setLoading(false);
      }
    };

    fetchOrderDetail();
  }, [id, isAuthenticated, navigate]);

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

  const handleCancelOrder = async () => {
    if (!order) return;

    try {
      setCancelling(true);
      await orderApi.cancel(order.id);
      setOrder({ ...order, orderStatus: "cancelled" });
      toast.success("Đơn hàng đã được hủy thành công");
    } catch (error) {
      console.error("Error cancelling order:", error);
      toast.error("Không thể hủy đơn hàng");
    } finally {
      setCancelling(false);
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
          <p className="text-muted-foreground mt-4">
            Đang tải thông tin đơn hàng...
          </p>
        </main>
        <Footer />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header showSearch={false} />
        <main className="flex-1 container mx-auto px-4 py-16 text-center">
          <Package className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <h1 className="text-2xl font-display font-bold mb-2">
            Không tìm thấy đơn hàng
          </h1>
          <Link to="/orders">
            <Button>Quay lại danh sách</Button>
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header showSearch={false} />
      <main className="flex-1 container mx-auto px-4 py-8">
        {/* Back Button */}
        <button
          onClick={() => navigate("/orders")}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-smooth mb-6"
        >
          <ArrowLeft className="h-5 w-5" />
          Quay lại danh sách đơn hàng
        </button>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Order Info */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader className="bg-muted/50">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="space-y-1">
                    <CardTitle className="text-xl">
                      Đơn hàng #{order.id.slice(0, 8).toUpperCase()}
                    </CardTitle>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      {new Date(order.createdAt).toLocaleDateString("vi-VN", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                  </div>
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
                            disabled={cancelling}
                          >
                            {cancelling ? (
                              <Loader2 className="h-4 w-4 animate-spin mr-1" />
                            ) : (
                              <XCircle className="h-4 w-4 mr-1" />
                            )}
                            Hủy đơn
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>
                              Xác nhận hủy đơn hàng
                            </AlertDialogTitle>
                            <AlertDialogDescription>
                              Bạn có chắc chắn muốn hủy đơn hàng này? Hành động
                              này không thể hoàn tác.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Không</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={handleCancelOrder}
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
                {/* Rejection reason if rejected */}
                {order.orderStatus === "rejected" && order.rejectionReason && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                    <p className="text-red-700">
                      <strong>Lý do từ chối:</strong> {order.rejectionReason}
                    </p>
                  </div>
                )}

                {/* Order Items */}
                <h3 className="font-semibold text-lg mb-4">Sản phẩm</h3>
                <div className="space-y-4">
                  {order.items?.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-4 p-4 bg-muted/30 rounded-lg"
                    >
                      <Link to={`/book/${item.bookId}`} className="shrink-0">
                        <div className="w-16 h-20 bg-muted rounded overflow-hidden">
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Package className="h-8 w-8 text-muted-foreground" />
                            </div>
                          )}
                        </div>
                      </Link>
                      <div className="flex-1">
                        <Link
                          to={`/book/${item.bookId}`}
                          className="font-medium hover:text-primary transition-colors"
                        >
                          {item.title}
                        </Link>
                        <p className="text-sm text-muted-foreground mt-1">
                          {formatPrice(item.price)} x {item.quantity}
                        </p>
                      </div>
                      <p className="font-semibold text-primary">
                        {formatPrice(item.price * item.quantity)}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Shipped/Delivered dates */}
                {(order.shippedAt || order.deliveredAt) && (
                  <div className="mt-6 pt-4 border-t border-border space-y-2">
                    {order.shippedAt && (
                      <p className="text-sm text-muted-foreground">
                        <strong>Ngày giao hàng:</strong>{" "}
                        {new Date(order.shippedAt).toLocaleDateString("vi-VN", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </p>
                    )}
                    {order.deliveredAt && (
                      <p className="text-sm text-muted-foreground">
                        <strong>Ngày nhận hàng:</strong>{" "}
                        {new Date(order.deliveredAt).toLocaleDateString(
                          "vi-VN",
                          {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          }
                        )}
                      </p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle>Tóm tắt đơn hàng</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Shipping Address */}
                {address && (
                  <div className="p-4 bg-muted/30 rounded-lg">
                    <div className="flex items-start gap-3">
                      <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div className="text-sm">
                        <p className="font-medium">{address.receiverName}</p>
                        <p className="text-muted-foreground">
                          {address.receiverPhone}
                        </p>
                        <p className="text-muted-foreground mt-1">
                          {address.address}, {address.district}, {address.city}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Coupon info */}
                {order.couponCode && (
                  <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-sm text-green-700">
                      Mã giảm giá: <strong>{order.couponCode}</strong>
                    </p>
                  </div>
                )}

                {/* Totals */}
                <div className="space-y-3 pt-4 border-t border-border">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Tạm tính:</span>
                    <span>{formatPrice(order.subtotal)}</span>
                  </div>
                  {order.discount > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Giảm giá:</span>
                      <span className="text-green-600">
                        -{formatPrice(order.discount)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold text-lg pt-3 border-t border-border">
                    <span>Tổng cộng:</span>
                    <span className="text-primary">
                      {formatPrice(order.totalPrice)}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
