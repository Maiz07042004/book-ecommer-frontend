import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { orderApi } from "@/api/orderApi";
import { addressApi } from "@/api/authApi";
import type { Order } from "@/types/order";
import type { UserAddress } from "@/types/user";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Search,
  Eye,
  Check,
  X,
  Truck,
  Package,
  Loader2,
  MapPin,
} from "lucide-react";
import { toast } from "sonner";

const statusOptions = [
  { value: "pending", label: "Chờ xử lý", color: "bg-amber/20 text-amber" },
  {
    value: "approved",
    label: "Đã duyệt",
    color: "bg-blue-500/20 text-blue-500",
  },
  {
    value: "rejected",
    label: "Bị từ chối",
    color: "bg-red-500/20 text-red-500",
  },
  {
    value: "shipping",
    label: "Đang giao",
    color: "bg-purple-500/20 text-purple-500",
  },
  {
    value: "delivered",
    label: "Đã giao",
    color: "bg-secondary/20 text-secondary",
  },
  {
    value: "cancelled",
    label: "Đã hủy",
    color: "bg-destructive/20 text-destructive",
  },
];

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isRejectOpen, setIsRejectOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [selectedAddress, setSelectedAddress] = useState<UserAddress | null>(
    null
  );
  const [detailLoading, setDetailLoading] = useState(false);
  const [rejectReason, setRejectReason] = useState("");

  // Fetch orders from API
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        const data = await orderApi.listAll();
        setOrders(data);
      } catch (error) {
        console.error("Error fetching orders:", error);
        toast.error("Không thể tải danh sách đơn hàng");
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const filteredOrders = orders.filter((order) => {
    const matchesSearch = order.id
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || order.orderStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(price);
  };

  const handleView = async (order: Order) => {
    setIsViewOpen(true);
    setSelectedOrder(order);
    setSelectedAddress(null);
    setDetailLoading(true);

    try {
      // Fetch full order details with items
      const fullOrder = await orderApi.get(order.id);
      setSelectedOrder(fullOrder);

      // Fetch address if exists
      if (fullOrder.addressId) {
        try {
          const address = await addressApi.get(fullOrder.addressId);
          setSelectedAddress(address);
        } catch (err) {
          console.error("Error fetching address:", err);
        }
      }
    } catch (error) {
      console.error("Error fetching order details:", error);
      toast.error("Không thể tải chi tiết đơn hàng");
    } finally {
      setDetailLoading(false);
    }
  };

  const handleApprove = async (orderId: string) => {
    try {
      setActionLoading(orderId);
      const updated = await orderApi.approve(orderId);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      toast.success("Đã duyệt đơn hàng");
    } catch (error) {
      console.error("Error approving order:", error);
      toast.error("Không thể duyệt đơn hàng");
    } finally {
      setActionLoading(null);
    }
  };

  const handleOpenReject = (order: Order) => {
    setSelectedOrder(order);
    setRejectReason("");
    setIsRejectOpen(true);
  };

  const handleReject = async () => {
    if (!selectedOrder || !rejectReason.trim()) {
      toast.error("Vui lòng nhập lý do từ chối");
      return;
    }
    try {
      setActionLoading(selectedOrder.id);
      const updated = await orderApi.reject(selectedOrder.id, rejectReason);
      setOrders((prev) =>
        prev.map((o) => (o.id === selectedOrder.id ? updated : o))
      );
      toast.success("Đã từ chối đơn hàng");
      setIsRejectOpen(false);
    } catch (error) {
      console.error("Error rejecting order:", error);
      toast.error("Không thể từ chối đơn hàng");
    } finally {
      setActionLoading(null);
    }
  };

  const handleShip = async (orderId: string) => {
    try {
      setActionLoading(orderId);
      const updated = await orderApi.ship(orderId);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      toast.success("Đã chuyển sang trạng thái giao hàng");
    } catch (error) {
      console.error("Error shipping order:", error);
      toast.error("Không thể cập nhật trạng thái");
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeliver = async (orderId: string) => {
    try {
      setActionLoading(orderId);
      const updated = await orderApi.deliver(orderId);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      toast.success("Đã xác nhận giao hàng thành công");
    } catch (error) {
      console.error("Error delivering order:", error);
      toast.error("Không thể cập nhật trạng thái");
    } finally {
      setActionLoading(null);
    }
  };

  const getStatusStyle = (status: string) => {
    return statusOptions.find((s) => s.value === status)?.color || "";
  };

  const getStatusLabel = (status: string) => {
    return statusOptions.find((s) => s.value === status)?.label || status;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("vi-VN", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <AdminLayout title="Quản lý đơn hàng" description="Đang tải...">
        <div className="flex justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout
      title="Quản lý đơn hàng"
      description={`${orders.length} đơn hàng`}
    >
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Tìm mã đơn..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Trạng thái" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tất cả</SelectItem>
            {statusOptions.map((s) => (
              <SelectItem key={s.value} value={s.value}>
                {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="bg-card rounded-xl shadow-soft overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr>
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
                <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => (
                <tr key={order.id} className="border-t border-border">
                  <td className="py-3 px-4">
                    <span className="font-mono text-sm">
                      #{order.id.slice(0, 8).toUpperCase()}
                    </span>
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
                  <td className="py-3 px-4">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleView(order)}
                        title="Chi tiết"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>

                      {order.orderStatus === "pending" && (
                        <>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleApprove(order.id)}
                            disabled={actionLoading === order.id}
                            title="Duyệt"
                            className="text-green-600 hover:text-green-700"
                          >
                            {actionLoading === order.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Check className="h-4 w-4" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleOpenReject(order)}
                            disabled={actionLoading === order.id}
                            title="Từ chối"
                            className="text-red-600 hover:text-red-700"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </>
                      )}

                      {order.orderStatus === "approved" && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleShip(order.id)}
                          disabled={actionLoading === order.id}
                          title="Giao hàng"
                          className="text-purple-600 hover:text-purple-700"
                        >
                          {actionLoading === order.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Truck className="h-4 w-4" />
                          )}
                        </Button>
                      )}

                      {order.orderStatus === "shipping" && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDeliver(order.id)}
                          disabled={actionLoading === order.id}
                          title="Đã giao"
                          className="text-green-600 hover:text-green-700"
                        >
                          {actionLoading === order.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Package className="h-4 w-4" />
                          )}
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Dialog */}
      <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              Chi tiết đơn hàng #{selectedOrder?.id.slice(0, 8).toUpperCase()}
            </DialogTitle>
          </DialogHeader>

          {detailLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : selectedOrder ? (
            <div className="space-y-6 mt-4">
              {/* Status */}
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Trạng thái:</span>
                <span
                  className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusStyle(
                    selectedOrder.orderStatus
                  )}`}
                >
                  {getStatusLabel(selectedOrder.orderStatus)}
                </span>
              </div>

              {/* Rejection reason */}
              {selectedOrder.rejectionReason && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <p className="text-sm text-red-700">
                    <strong>Lý do từ chối:</strong>{" "}
                    {selectedOrder.rejectionReason}
                  </p>
                </div>
              )}

              {/* Shipping Address */}
              {selectedAddress && (
                <div className="bg-muted/30 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
                    <div className="text-sm">
                      <p className="font-medium">
                        {selectedAddress.receiverName}
                      </p>
                      <p className="text-muted-foreground">
                        {selectedAddress.receiverPhone}
                      </p>
                      <p className="text-muted-foreground mt-1">
                        {selectedAddress.address}, {selectedAddress.district},{" "}
                        {selectedAddress.city}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Order Items */}
              {selectedOrder.items && selectedOrder.items.length > 0 && (
                <div>
                  <Label className="text-muted-foreground mb-2 block">
                    Sản phẩm ({selectedOrder.items.length})
                  </Label>
                  <div className="space-y-3">
                    {selectedOrder.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg"
                      >
                        <div className="w-12 h-16 bg-muted rounded overflow-hidden flex-shrink-0">
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Package className="h-6 w-6 text-muted-foreground" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{item.title}</p>
                          <p className="text-sm text-muted-foreground">
                            {formatPrice(item.price)} x {item.quantity}
                          </p>
                        </div>
                        <p className="font-semibold text-primary">
                          {formatPrice(item.price * item.quantity)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Coupon */}
              {selectedOrder.couponCode && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                  <p className="text-sm text-green-700">
                    Mã giảm giá: <strong>{selectedOrder.couponCode}</strong>
                  </p>
                </div>
              )}

              {/* Totals */}
              <div className="border-t border-border pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tạm tính</span>
                  <span>{formatPrice(selectedOrder.subtotal)}</span>
                </div>
                {selectedOrder.discount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Giảm giá</span>
                    <span className="text-green-600">
                      -{formatPrice(selectedOrder.discount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-lg pt-2">
                  <span>Tổng cộng</span>
                  <span className="text-primary">
                    {formatPrice(selectedOrder.totalPrice)}
                  </span>
                </div>
              </div>

              {/* Dates */}
              <div className="text-sm text-muted-foreground border-t border-border pt-4">
                <p>Ngày đặt: {formatDate(selectedOrder.createdAt)}</p>
                {selectedOrder.shippedAt && (
                  <p>Ngày giao: {formatDate(selectedOrder.shippedAt)}</p>
                )}
                {selectedOrder.deliveredAt && (
                  <p>Ngày nhận: {formatDate(selectedOrder.deliveredAt)}</p>
                )}
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={isRejectOpen} onOpenChange={setIsRejectOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Từ chối đơn hàng</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div>
              <Label>Lý do từ chối *</Label>
              <Input
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Nhập lý do từ chối..."
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setIsRejectOpen(false)}
                className="flex-1"
              >
                Hủy
              </Button>
              <Button
                variant="destructive"
                onClick={handleReject}
                disabled={actionLoading !== null}
                className="flex-1"
              >
                {actionLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : null}
                Từ chối
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
