import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCartStore } from "@/store/cartStore";
import { useAuthStore } from "@/store/authStore";
import { addressApi } from "@/api/authApi";
import { orderApi } from "@/api/orderApi";
import type { UserAddress } from "@/types/user";
import type { Order } from "@/types/order";
import { toast } from "sonner";
import {
  User,
  MapPin,
  Phone,
  CreditCard,
  Truck,
  CheckCircle,
  Loader2,
  ArrowLeft,
  Plus,
  Check,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export default function Checkout() {
  const navigate = useNavigate();
  const { totals, fetchTotals, appliedCoupon } = useCartStore();
  const { isAuthenticated } = useAuthStore();

  const [addresses, setAddresses] = useState<UserAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(
    null
  );
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newAddress, setNewAddress] = useState({
    receiverName: "",
    receiverPhone: "",
    address: "",
    city: "",
    district: "",
    isDefault: false,
  });

  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingAddresses, setIsLoadingAddresses] = useState(true);
  const [isSuccess, setIsSuccess] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);

  // Fetch addresses and cart totals on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoadingAddresses(true);

        // Fetch addresses
        if (isAuthenticated) {
          const addressList = await addressApi.list();
          setAddresses(addressList);

          // Set default address if exists
          const defaultAddr = addressList.find((a) => a.isDefault);
          if (defaultAddr) {
            setSelectedAddressId(defaultAddr.id);
          } else if (addressList.length > 0) {
            setSelectedAddressId(addressList[0].id);
          }
        }

        // Fetch cart totals
        await fetchTotals();
      } catch (error) {
        console.error("Error fetching data:", error);
        toast.error("Không thể tải dữ liệu");
      } finally {
        setIsLoadingAddresses(false);
      }
    };

    fetchData();
  }, [isAuthenticated, fetchTotals]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(price);
  };

  // Use totals from API
  const subtotal = totals?.subtotal ?? 0;
  const discount = totals?.discount ?? 0;
  const total = totals?.total ?? 0;
  const shippingFee = subtotal >= 30000 ? 0 : 10000;
  const finalPrice = total + shippingFee;
  const selectedItems = totals?.items ?? [];

  const handleNewAddressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setNewAddress((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleAddNewAddress = async () => {
    if (
      !newAddress.receiverName ||
      !newAddress.receiverPhone ||
      !newAddress.address ||
      !newAddress.city ||
      !newAddress.district
    ) {
      toast.error("Vui lòng điền đầy đủ thông tin địa chỉ");
      return;
    }

    if (
      newAddress.receiverPhone.length < 10 ||
      newAddress.receiverPhone.length > 15
    ) {
      toast.error("Số điện thoại không hợp lệ");
      return;
    }

    try {
      await addressApi.create(newAddress);

      // Refresh addresses
      const addressList = await addressApi.list();
      setAddresses(addressList);

      // Select the new address if it's the first one
      if (addressList.length === 1) {
        setSelectedAddressId(addressList[0].id);
      }

      toast.success("Đã thêm địa chỉ mới");
      setIsAddingNew(false);
      setNewAddress({
        receiverName: "",
        receiverPhone: "",
        address: "",
        city: "",
        district: "",
        isDefault: false,
      });
    } catch (error) {
      console.error("Error creating address:", error);
      toast.error("Không thể thêm địa chỉ");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedAddressId) {
      toast.error("Vui lòng chọn địa chỉ giao hàng");
      return;
    }

    if (!isAuthenticated) {
      toast.error("Vui lòng đăng nhập để đặt hàng");
      navigate("/login");
      return;
    }

    try {
      setIsLoading(true);

      // Create order via API
      const orderData = {
        addressId: selectedAddressId,
        couponReservationId: appliedCoupon?.reservationId,
      };

      const order = await orderApi.create(orderData);
      setCreatedOrder(order);
      setIsSuccess(true);

      // Cart is already cleared by API, no need to fetch again
      toast.success("Đặt hàng thành công!");
    } catch (error) {
      console.error("Error creating order:", error);
      toast.error("Không thể tạo đơn hàng. Vui lòng thử lại.");
    } finally {
      setIsLoading(false);
    }
  };

  // Redirect to cart if no items
  if (!isLoadingAddresses && selectedItems.length === 0 && !isSuccess) {
    navigate("/cart");
    return null;
  }

  // Success screen
  if (isSuccess) {
    return (
      <div className="min-h-screen bg-background">
        <Header showSearch={false} />
        <main className="container mx-auto px-4 py-16 text-center">
          <div className="max-w-md mx-auto animate-fade-in">
            <div className="w-20 h-20 rounded-full bg-secondary/20 flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="h-10 w-10 text-secondary" />
            </div>
            <h1 className="font-display text-3xl font-bold text-foreground">
              Đặt hàng thành công!
            </h1>
            {createdOrder && (
              <p className="text-muted-foreground mt-2">
                Mã đơn hàng:{" "}
                <span className="font-mono font-bold">
                  {createdOrder.id.slice(0, 8).toUpperCase()}
                </span>
              </p>
            )}
            <p className="text-muted-foreground mt-3 mb-8">
              Cảm ơn bạn đã đặt hàng. Chúng tôi sẽ liên hệ với bạn sớm nhất để
              xác nhận đơn hàng.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button onClick={() => navigate("/orders")} variant="outline">
                Xem đơn hàng
              </Button>
              <Button onClick={() => navigate("/")} size="lg">
                Tiếp tục mua sắm
              </Button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const selectedAddress = addresses.find(
    (addr) => addr.id === selectedAddressId
  );

  return (
    <div className="min-h-screen bg-background">
      <Header showSearch={false} />

      <main className="container mx-auto px-4 py-8">
        <button
          onClick={() => navigate("/cart")}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-smooth mb-6"
        >
          <ArrowLeft className="h-5 w-5" />
          Quay lại giỏ hàng
        </button>

        <h1 className="font-display text-3xl font-bold text-foreground mb-8">
          Thanh toán
        </h1>

        <form onSubmit={handleSubmit}>
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              {/* Address Selection */}
              <div className="bg-card rounded-xl shadow-soft p-6 animate-fade-in">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display text-xl font-bold flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-primary" />
                    Địa chỉ giao hàng
                  </h2>
                  <Dialog open={isAddingNew} onOpenChange={setIsAddingNew}>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm">
                        <Plus className="h-4 w-4 mr-1" />
                        Thêm địa chỉ
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-md">
                      <DialogHeader>
                        <DialogTitle>Thêm địa chỉ mới</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4 mt-4">
                        <div>
                          <label className="text-sm font-medium mb-1 block">
                            Tên người nhận *
                          </label>
                          <Input
                            name="receiverName"
                            value={newAddress.receiverName}
                            onChange={handleNewAddressChange}
                            placeholder="Nguyễn Văn A"
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium mb-1 block">
                            Số điện thoại *
                          </label>
                          <div className="relative">
                            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                            <Input
                              name="receiverPhone"
                              value={newAddress.receiverPhone}
                              onChange={handleNewAddressChange}
                              placeholder="0912 345 678"
                              className="pl-10"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="text-sm font-medium mb-1 block">
                            Địa chỉ *
                          </label>
                          <Input
                            name="address"
                            value={newAddress.address}
                            onChange={handleNewAddressChange}
                            placeholder="Số nhà, tên đường, phường/xã"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="text-sm font-medium mb-1 block">
                              Quận/Huyện *
                            </label>
                            <Input
                              name="district"
                              value={newAddress.district}
                              onChange={handleNewAddressChange}
                              placeholder="Quận 1"
                            />
                          </div>
                          <div>
                            <label className="text-sm font-medium mb-1 block">
                              Tỉnh/Thành phố *
                            </label>
                            <Input
                              name="city"
                              value={newAddress.city}
                              onChange={handleNewAddressChange}
                              placeholder="TP. Hồ Chí Minh"
                            />
                          </div>
                        </div>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            name="isDefault"
                            checked={newAddress.isDefault}
                            onChange={handleNewAddressChange}
                            className="w-4 h-4 rounded border-border"
                          />
                          <span className="text-sm">
                            Đặt làm địa chỉ mặc định
                          </span>
                        </label>
                        <div className="flex gap-3 pt-2">
                          <Button
                            type="button"
                            variant="outline"
                            className="flex-1"
                            onClick={() => setIsAddingNew(false)}
                          >
                            Hủy
                          </Button>
                          <Button
                            type="button"
                            className="flex-1"
                            onClick={handleAddNewAddress}
                          >
                            Lưu địa chỉ
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>

                {isLoadingAddresses ? (
                  <div className="text-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto" />
                    <p className="text-muted-foreground mt-2">
                      Đang tải địa chỉ...
                    </p>
                  </div>
                ) : addresses.length > 0 ? (
                  <div className="space-y-3">
                    {addresses.map((addr) => (
                      <label
                        key={addr.id}
                        className={`flex items-start gap-3 p-4 rounded-lg border-2 cursor-pointer transition-smooth ${
                          selectedAddressId === addr.id
                            ? "border-primary bg-primary/5"
                            : "border-border hover:border-primary/50"
                        }`}
                      >
                        <input
                          type="radio"
                          name="selectedAddress"
                          value={addr.id}
                          checked={selectedAddressId === addr.id}
                          onChange={() => setSelectedAddressId(addr.id)}
                          className="w-5 h-5 mt-1 text-primary"
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold">
                              {addr.receiverName}
                            </span>
                            <span className="text-muted-foreground">|</span>
                            <span className="text-muted-foreground">
                              {addr.receiverPhone}
                            </span>
                            {addr.isDefault && (
                              <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">
                                Mặc định
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">
                            {addr.address}, {addr.district}, {addr.city}
                          </p>
                        </div>
                        {selectedAddressId === addr.id && (
                          <Check className="h-5 w-5 text-primary" />
                        )}
                      </label>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 border-2 border-dashed border-border rounded-lg">
                    <MapPin className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                    <p className="text-muted-foreground mb-4">
                      Bạn chưa có địa chỉ giao hàng nào
                    </p>
                    <Button
                      variant="outline"
                      onClick={() => setIsAddingNew(true)}
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Thêm địa chỉ mới
                    </Button>
                  </div>
                )}
              </div>

              {/* Payment Method */}
              <div className="bg-card rounded-xl shadow-soft p-6 animate-fade-in">
                <h2 className="font-display text-xl font-bold flex items-center gap-2 mb-4">
                  <CreditCard className="h-5 w-5 text-primary" />
                  Phương thức thanh toán
                </h2>

                <div className="space-y-3">
                  <label
                    className={`flex items-center gap-3 p-4 rounded-lg border-2 cursor-pointer transition-smooth ${
                      paymentMethod === "cod"
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cod"
                      checked={paymentMethod === "cod"}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-5 h-5 text-primary"
                    />
                    <Truck className="h-5 w-5 text-primary" />
                    <span className="font-medium">
                      Thanh toán khi nhận hàng (COD)
                    </span>
                  </label>
                  <label
                    className={`flex items-center gap-3 p-4 rounded-lg border-2 cursor-pointer transition-smooth ${
                      paymentMethod === "bank"
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="bank"
                      checked={paymentMethod === "bank"}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-5 h-5 text-primary"
                    />
                    <CreditCard className="h-5 w-5 text-muted-foreground" />
                    <span className="font-medium">Chuyển khoản ngân hàng</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-card rounded-xl shadow-soft p-6 sticky top-24 animate-fade-in">
                <h2 className="font-display text-xl font-bold mb-4">
                  Đơn hàng của bạn
                </h2>

                {/* Selected Address Preview */}
                {selectedAddress && (
                  <div className="bg-muted/50 rounded-lg p-3 mb-4">
                    <p className="text-sm font-medium">
                      {selectedAddress.receiverName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {selectedAddress.receiverPhone}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {selectedAddress.address}, {selectedAddress.district},{" "}
                      {selectedAddress.city}
                    </p>
                  </div>
                )}

                {/* Items */}
                <div className="space-y-3 max-h-60 overflow-y-auto">
                  {selectedItems.map((item) => (
                    <div key={item.bookId} className="flex gap-3">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium line-clamp-2">
                          {item.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          x{item.quantity}
                        </p>
                        <p className="text-sm font-semibold text-primary">
                          {formatPrice(item.lineTotal)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Totals */}
                <div className="space-y-3 pt-4 mt-4 border-t border-border">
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
                    <span className="text-muted-foreground">
                      Phí vận chuyển
                    </span>
                    <span
                      className={`font-medium ${
                        shippingFee === 0 ? "text-secondary" : ""
                      }`}
                    >
                      {shippingFee === 0
                        ? "Miễn phí"
                        : formatPrice(shippingFee)}
                    </span>
                  </div>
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
                  type="submit"
                  variant="accent"
                  size="lg"
                  className="w-full mt-6"
                  disabled={isLoading || !selectedAddressId}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin mr-2" />
                      Đang xử lý...
                    </>
                  ) : (
                    "Đặt hàng"
                  )}
                </Button>

                {!isAuthenticated && (
                  <p className="text-xs text-center text-muted-foreground mt-4">
                    <a href="/login" className="text-primary hover:underline">
                      Đăng nhập
                    </a>{" "}
                    để theo dõi đơn hàng dễ dàng hơn
                  </p>
                )}
              </div>
            </div>
          </div>
        </form>
      </main>

      <Footer />
    </div>
  );
}
