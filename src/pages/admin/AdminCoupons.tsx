import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { couponApi } from "@/api/couponApi";
import type { Coupon, CouponCreateDTO, CouponUpdateDTO } from "@/types/coupon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Pencil, Trash2, Search, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";

const defaultCouponForm = {
  code: "",
  description: "",
  discountType: "percentage" as "percentage" | "fixed",
  discountValue: 10,
  minOrderValue: 100000,
  maxDiscount: undefined as number | undefined,
  usageLimit: 100,
  perUserLimit: 1,
  startDate: new Date().toISOString().split("T")[0],
  endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split("T")[0],
};

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [toggleLoading, setToggleLoading] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
  const [formData, setFormData] = useState(defaultCouponForm);

  // Fetch coupons from API
  useEffect(() => {
    const fetchCoupons = async () => {
      try {
        setLoading(true);
        const data = await couponApi.list();
        setCoupons(data);
      } catch (error) {
        console.error("Error fetching coupons:", error);
        toast.error("Không thể tải danh sách mã giảm giá");
      } finally {
        setLoading(false);
      }
    };
    fetchCoupons();
  }, []);

  const filteredCoupons = coupons.filter((coupon) =>
    coupon.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("vi-VN").format(price) + "đ";
  };

  const formatDate = (date: Date | string) => {
    const d = typeof date === "string" ? new Date(date) : date;
    return d.toLocaleDateString("vi-VN");
  };

  const resetForm = () => {
    setFormData(defaultCouponForm);
    setEditingCoupon(null);
  };

  const handleOpenDialog = (coupon?: Coupon) => {
    if (coupon) {
      setEditingCoupon(coupon);
      setFormData({
        code: coupon.code,
        description: coupon.description || "",
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        minOrderValue: coupon.minOrderValue || 0,
        maxDiscount: coupon.maxDiscount || undefined,
        usageLimit: coupon.usageLimit || 100,
        perUserLimit: coupon.perUserLimit || 1,
        startDate: new Date(coupon.startDate).toISOString().split("T")[0],
        endDate: new Date(coupon.endDate).toISOString().split("T")[0],
      });
    } else {
      resetForm();
    }
    setIsDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!formData.code || !formData.discountValue) {
      toast.error("Vui lòng điền đầy đủ thông tin");
      return;
    }

    try {
      setActionLoading(true);

      if (editingCoupon) {
        // Update existing coupon
        const updateData: CouponUpdateDTO = {
          description: formData.description || undefined,
          discountType: formData.discountType,
          discountValue: formData.discountValue,
          minOrderValue: formData.minOrderValue,
          maxDiscount: formData.maxDiscount,
          usageLimit: formData.usageLimit,
          perUserLimit: formData.perUserLimit,
          startDate: new Date(formData.startDate),
          endDate: new Date(formData.endDate),
        };
        await couponApi.update(editingCoupon.id, updateData);

        // Refresh list
        const data = await couponApi.list();
        setCoupons(data);
        toast.success("Cập nhật mã giảm giá thành công");
      } else {
        // Create new coupon
        const createData: CouponCreateDTO = {
          code: formData.code,
          description: formData.description || undefined,
          discountType: formData.discountType,
          discountValue: formData.discountValue,
          minOrderValue: formData.minOrderValue,
          maxDiscount: formData.maxDiscount,
          usageLimit: formData.usageLimit,
          perUserLimit: formData.perUserLimit,
          startDate: new Date(formData.startDate),
          endDate: new Date(formData.endDate),
        };
        await couponApi.create(createData);

        // Refresh list
        const data = await couponApi.list();
        setCoupons(data);
        toast.success("Thêm mã giảm giá thành công");
      }

      setIsDialogOpen(false);
      resetForm();
    } catch (error) {
      console.error("Error saving coupon:", error);
      toast.error("Không thể lưu mã giảm giá");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Bạn có chắc muốn xóa mã giảm giá này?")) return;

    try {
      setActionLoading(true);
      await couponApi.delete(id);
      setCoupons((prev) => prev.filter((c) => c.id !== id));
      toast.success("Xóa mã giảm giá thành công");
    } catch (error) {
      console.error("Error deleting coupon:", error);
      toast.error("Không thể xóa mã giảm giá");
    } finally {
      setActionLoading(false);
    }
  };

  // Toggle coupon status between active/inactive/scheduled
  const handleToggleStatus = async (coupon: Coupon) => {
    // Only allow toggle for active/inactive/scheduled status
    if (
      coupon.status !== "active" &&
      coupon.status !== "inactive" &&
      coupon.status !== "scheduled"
    ) {
      toast.error("Không thể thay đổi trạng thái mã đã hết hạn");
      return;
    }

    // If active -> deactive, if inactive/scheduled -> active
    const shouldActivate = coupon.status !== "active";

    try {
      setToggleLoading(coupon.id);

      if (shouldActivate) {
        await couponApi.activate(coupon.id);
      } else {
        await couponApi.deactivate(coupon.id);
      }

      // Update local state
      const newStatus = shouldActivate ? "active" : "inactive";
      setCoupons((prev) =>
        prev.map((c) => (c.id === coupon.id ? { ...c, status: newStatus } : c))
      );
      toast.success(
        shouldActivate ? "Đã kích hoạt mã giảm giá" : "Đã tạm dừng mã giảm giá"
      );
    } catch (error) {
      console.error("Error toggling coupon status:", error);
      toast.error("Không thể cập nhật trạng thái");
    } finally {
      setToggleLoading(null);
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-500/20 text-green-700";
      case "scheduled":
        return "bg-blue-500/20 text-blue-700";
      case "inactive":
        return "bg-gray-500/20 text-gray-700";
      case "expired":
        return "bg-red-500/20 text-red-700";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "active":
        return "Đang hoạt động";
      case "scheduled":
        return "Chưa bắt đầu";
      case "inactive":
        return "Tạm dừng";
      case "expired":
        return "Đã hết hạn";
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <AdminLayout title="Quản lý mã giảm giá" description="Đang tải...">
        <div className="flex justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout
      title="Quản lý mã giảm giá"
      description={`${coupons.length} mã giảm giá`}
    >
      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Tìm mã giảm giá..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => handleOpenDialog()}>
              <Plus className="h-4 w-4 mr-2" />
              Thêm mã giảm giá
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>
                {editingCoupon
                  ? "Chỉnh sửa mã giảm giá"
                  : "Thêm mã giảm giá mới"}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div>
                <Label>Mã giảm giá</Label>
                <Input
                  value={formData.code}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      code: e.target.value.toUpperCase(),
                    })
                  }
                  placeholder="SALE20"
                  disabled={!!editingCoupon}
                />
              </div>

              <div>
                <Label>Mô tả</Label>
                <Input
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="Giảm giá 20% cho đơn hàng..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Loại giảm giá</Label>
                  <Select
                    value={formData.discountType}
                    onValueChange={(v: "percentage" | "fixed") =>
                      setFormData({ ...formData, discountType: v })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="percentage">Phần trăm (%)</SelectItem>
                      <SelectItem value="fixed">Số tiền cố định</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>
                    Giá trị{" "}
                    {formData.discountType === "percentage" ? "(%)" : "(VND)"}
                  </Label>
                  <Input
                    type="number"
                    value={formData.discountValue}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        discountValue: Number(e.target.value),
                      })
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Đơn tối thiểu (VND)</Label>
                  <Input
                    type="number"
                    value={formData.minOrderValue}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        minOrderValue: Number(e.target.value),
                      })
                    }
                  />
                </div>
                {formData.discountType === "percentage" && (
                  <div>
                    <Label>Giảm tối đa (VND)</Label>
                    <Input
                      type="number"
                      value={formData.maxDiscount || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          maxDiscount: e.target.value
                            ? Number(e.target.value)
                            : undefined,
                        })
                      }
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Lượt sử dụng tối đa</Label>
                  <Input
                    type="number"
                    value={formData.usageLimit}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        usageLimit: Number(e.target.value),
                      })
                    }
                  />
                </div>
                <div>
                  <Label>Giới hạn / người</Label>
                  <Input
                    type="number"
                    value={formData.perUserLimit}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        perUserLimit: Number(e.target.value),
                      })
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Ngày bắt đầu</Label>
                  <Input
                    type="date"
                    value={formData.startDate}
                    onChange={(e) =>
                      setFormData({ ...formData, startDate: e.target.value })
                    }
                  />
                </div>
                <div>
                  <Label>Ngày kết thúc</Label>
                  <Input
                    type="date"
                    value={formData.endDate}
                    onChange={(e) =>
                      setFormData({ ...formData, endDate: e.target.value })
                    }
                  />
                </div>
              </div>

              <Button
                onClick={handleSubmit}
                className="w-full"
                disabled={actionLoading}
              >
                {actionLoading && (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                )}
                {editingCoupon ? "Cập nhật" : "Thêm mới"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Table */}
      <div className="bg-card rounded-xl shadow-soft overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                  Mã
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                  Giảm giá
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                  Đơn tối thiểu
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                  Sử dụng
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                  Thời hạn
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                  Trạng thái
                </th>
                <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredCoupons.map((coupon) => (
                <tr key={coupon.id} className="border-t border-border">
                  <td className="py-3 px-4">
                    <span className="font-mono font-bold text-primary">
                      {coupon.code}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    {coupon.discountType === "percentage"
                      ? `${coupon.discountValue}%`
                      : formatPrice(coupon.discountValue)}
                    {coupon.maxDiscount && (
                      <span className="text-xs text-muted-foreground block">
                        (tối đa {formatPrice(coupon.maxDiscount)})
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    {coupon.minOrderValue
                      ? formatPrice(coupon.minOrderValue)
                      : "-"}
                  </td>
                  <td className="py-3 px-4">
                    {coupon.usedCount}/{coupon.usageLimit || "∞"}
                  </td>
                  <td className="py-3 px-4 text-sm text-muted-foreground">
                    {formatDate(coupon.startDate)} -{" "}
                    {formatDate(coupon.endDate)}
                  </td>
                  <td className="py-3 px-4">
                    <Badge className={getStatusStyle(coupon.status)}>
                      {getStatusLabel(coupon.status)}
                    </Badge>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex justify-end items-center gap-3">
                      {/* Switch for active/inactive/scheduled */}
                      {(coupon.status === "active" ||
                        coupon.status === "inactive" ||
                        coupon.status === "scheduled") && (
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={coupon.status === "active"}
                            onCheckedChange={() => handleToggleStatus(coupon)}
                            disabled={toggleLoading === coupon.id}
                          />
                          {toggleLoading === coupon.id && (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          )}
                        </div>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleOpenDialog(coupon)}
                        title="Chỉnh sửa"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(coupon.id)}
                        disabled={actionLoading}
                        title="Xóa"
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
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
