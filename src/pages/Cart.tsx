import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { useCartStore } from "@/store/cartStore";
import {
  Trash2,
  Minus,
  Plus,
  ShoppingBag,
  ArrowRight,
  Ticket,
  X,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";

export default function Cart() {
  const navigate = useNavigate();
  const {
    items,
    totals,
    loading,
    fetchCart,
    fetchTotals,
    removeFromCart,
    updateQuantity,
    toggleSelection,
    clearCart,
    applyCoupon,
    removeCoupon,
    appliedCoupon,
    getSelectedItems,
  } = useCartStore();

  const [couponCode, setCouponCode] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);

  // Fetch cart and totals on mount
  useEffect(() => {
    fetchCart();
    fetchTotals();
  }, [fetchCart, fetchTotals]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(price);
  };

  const selectedItems = getSelectedItems();

  // Use totals from API
  const subtotal = totals?.subtotal ?? 0;
  const discount = totals?.discount ?? 0;
  const total = totals?.total ?? 0;
  const shippingFee = subtotal >= 30000 ? 0 : 10000;
  const finalPrice = total + shippingFee;

  const handleSelectAll = async (checked: boolean) => {
    // Toggle all items selection
    for (const item of items) {
      if (item.selected !== checked) {
        await toggleSelection(item.bookId);
      }
    }
  };

  const handleSelectItem = async (bookId: string) => {
    await toggleSelection(bookId);
  };

  const handleCheckout = () => {
    if (selectedItems.length === 0) {
      toast.error("Vui lòng chọn ít nhất một sản phẩm");
      return;
    }
    navigate("/checkout");
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      toast.error("Vui lòng nhập mã giảm giá");
      return;
    }
    try {
      setCouponLoading(true);
      await applyCoupon(couponCode.trim());
      toast.success("Áp dụng mã giảm giá thành công");
      setCouponCode("");
    } catch (error) {
      toast.error("Mã giảm giá không hợp lệ hoặc bạn đã hết lượt sử dụng");
    } finally {
      setCouponLoading(false);
    }
  };

  const handleRemoveCoupon = async () => {
    await removeCoupon();
    toast.success("Đã xóa mã giảm giá");
  };

  const allSelected = items.length > 0 && items.every((item) => item.selected);

  if (loading && items.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <Header showSearch={false} />
        <main className="container mx-auto px-4 py-16 text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
          <p className="text-muted-foreground mt-4">Đang tải giỏ hàng...</p>
        </main>
        <Footer />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <Header showSearch={false} />
        <main className="container mx-auto px-4 py-16 text-center">
          <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center mx-auto mb-6">
            <ShoppingBag className="h-12 w-12 text-muted-foreground" />
          </div>
          <h1 className="font-display text-2xl font-bold text-foreground">
            Giỏ hàng trống
          </h1>
          <p className="text-muted-foreground mt-2 mb-6">
            Hãy khám phá và thêm sách vào giỏ hàng
          </p>
          <Link to="/">
            <Button size="lg">Tiếp tục mua sắm</Button>
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header showSearch={false} />
      <main className="container mx-auto px-4 py-8">
        <h1 className="font-display text-3xl font-bold text-foreground mb-8">
          Giỏ hàng ({items.length} sản phẩm)
        </h1>
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {/* Select All */}
            <div className="flex items-center gap-3 p-3 bg-card rounded-lg">
              <Checkbox
                id="select-all"
                checked={allSelected}
                onCheckedChange={handleSelectAll}
                disabled={loading}
              />
              <label
                htmlFor="select-all"
                className="text-sm font-medium cursor-pointer"
              >
                Chọn tất cả ({selectedItems.length}/{items.length})
              </label>
            </div>

            {items.map((item) => (
              <div
                key={item.bookId}
                className="flex gap-4 p-4 bg-card rounded-xl shadow-soft animate-fade-in"
              >
                <div className="flex items-center">
                  <Checkbox
                    checked={item.selected}
                    onCheckedChange={() => handleSelectItem(item.bookId)}
                    disabled={loading}
                  />
                </div>
                <Link to={`/book/${item.bookId}`} className="shrink-0">
                  <img
                    src={item.image || "/placeholder-book.png"}
                    alt={item.title}
                    className="w-24 h-32 object-cover rounded-lg"
                  />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link to={`/book/${item.bookId}`}>
                    <h3 className="font-display font-semibold text-foreground hover:text-primary transition-smooth line-clamp-2">
                      {item.title}
                    </h3>
                  </Link>
                  <p className="text-xs text-muted-foreground mt-1">
                    Thêm vào:{" "}
                    {new Date(item.addedAt).toLocaleDateString("vi-VN")}
                  </p>
                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() =>
                          updateQuantity(item.bookId, item.quantity - 1)
                        }
                        disabled={loading}
                      >
                        <Minus className="h-4 w-4" />
                      </Button>
                      <span className="w-10 text-center font-medium">
                        {item.quantity}
                      </span>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() =>
                          updateQuantity(item.bookId, item.quantity + 1)
                        }
                        disabled={loading}
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-primary">
                        {formatPrice(item.price * item.quantity)}
                      </p>
                      {item.quantity > 1 && (
                        <p className="text-xs text-muted-foreground">
                          {formatPrice(item.price)} / cuốn
                        </p>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeFromCart(item.bookId)}
                      className="text-muted-foreground hover:text-destructive transition-smooth flex item-center"
                      disabled={loading}
                    >
                      <Trash2 className="h-5 w-5" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
            <button
              onClick={clearCart}
              className="text-sm text-muted-foreground hover:text-destructive transition-smooth"
              disabled={loading}
            >
              Xóa tất cả
            </button>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-card rounded-xl shadow-soft p-6 sticky top-24">
              <h2 className="font-display text-xl font-bold mb-4">
                Tóm tắt đơn hàng
              </h2>

              {/* Coupon Input */}
              <div className="mb-4">
                <label className="text-sm text-muted-foreground mb-2 block">
                  Mã giảm giá
                </label>
                {appliedCoupon ? (
                  <div className="flex items-center justify-between p-3 bg-secondary/10 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Ticket className="h-4 w-4 text-secondary" />
                      <span className="font-mono font-bold text-secondary">
                        {appliedCoupon.code}
                      </span>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={handleRemoveCoupon}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <Input
                      placeholder="Nhập mã"
                      value={couponCode}
                      onChange={(e) =>
                        setCouponCode(e.target.value.toUpperCase())
                      }
                    />
                    <Button
                      variant="outline"
                      onClick={handleApplyCoupon}
                      disabled={couponLoading}
                    >
                      {couponLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        "Áp dụng"
                      )}
                    </Button>
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tạm tính</span>
                  <span className="font-medium">{formatPrice(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-secondary">
                    <span>Giảm giá</span>
                    <span className="font-medium">
                      -{formatPrice(discount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Phí vận chuyển</span>
                  <span
                    className={`font-medium ${
                      shippingFee === 0 ? "text-secondary" : ""
                    }`}
                  >
                    {shippingFee === 0 ? "Miễn phí" : formatPrice(shippingFee)}
                  </span>
                </div>
                {subtotal < 30000 && subtotal > 0 && (
                  <p className="text-xs text-amber">
                    Mua thêm {formatPrice(30000 - subtotal)} để được miễn phí
                    vận chuyển
                  </p>
                )}
                <div className="pt-3 border-t border-border">
                  <div className="flex justify-between">
                    <span className="font-semibold">Tổng cộng</span>
                    <span className="text-xl font-bold text-primary">
                      {formatPrice(finalPrice)}
                    </span>
                  </div>
                </div>
              </div>

              <Button
                variant="accent"
                size="lg"
                className="w-full mt-6"
                onClick={handleCheckout}
                disabled={selectedItems.length === 0 || loading}
              >
                {loading ? (
                  <Loader2 className="h-5 w-5 animate-spin mr-2" />
                ) : (
                  <>
                    Thanh toán ({selectedItems.length} sản phẩm){" "}
                    <ArrowRight className="h-5 w-5 ml-2" />
                  </>
                )}
              </Button>
              <Link to="/">
                <Button variant="ghost" size="lg" className="w-full mt-2">
                  Tiếp tục mua sắm
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
