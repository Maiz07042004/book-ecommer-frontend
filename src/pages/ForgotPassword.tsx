import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BookOpen,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  ArrowLeft,
  CheckCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { OTPInput } from "@/components/OTPInput";
import { useAuthStore } from "@/store/authStore";
import { toast } from "sonner";

type Step = "email" | "otp" | "password" | "success";

export default function ForgotPassword() {
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const { sendResetCode, verifyResetCode, resetPassword } = useAuthStore();
  const navigate = useNavigate();

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error("Vui lòng nhập email");
      return;
    }

    setIsLoading(true);
    const success = await sendResetCode(email);
    setIsLoading(false);

    if (success) {
      toast.success("Mã xác nhận đã được gửi đến email của bạn");
      setStep("otp");
    } else {
      toast.error("Email không tồn tại trong hệ thống");
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6) {
      toast.error("Vui lòng nhập đủ 6 số");
      return;
    }

    setIsLoading(true);
    const success = await verifyResetCode(email, otp);
    setIsLoading(false);

    if (success) {
      toast.success("Xác nhận thành công");
      setResetToken(success.resetToken);
      setStep("password");
    } else {
      toast.error("Mã xác nhận không đúng");
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!password || !confirmPassword) {
      toast.error("Vui lòng điền đầy đủ thông tin");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Mật khẩu xác nhận không khớp");
      return;
    }

    if (password.length < 6) {
      toast.error("Mật khẩu phải có ít nhất 6 ký tự");
      return;
    }

    setIsLoading(true);
    const success = await resetPassword(resetToken, password);
    setIsLoading(false);

    if (success) {
      setStep("success");
    } else {
      toast.error("Có lỗi xảy ra, vui lòng thử lại");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-hero flex items-center justify-center p-4">
      <div className="w-full max-w-md animate-fade-in">
        {/* Logo */}
        <Link to="/" className="flex items-center justify-center gap-2 mb-8">
          <BookOpen className="h-10 w-10 text-primary" />
          <span className="font-display text-3xl font-bold text-primary">
            BookStore
          </span>
        </Link>

        {/* Card */}
        <div className="bg-card rounded-2xl shadow-card p-8">
          {/* Step 1: Enter Email */}
          {step === "email" && (
            <>
              <div className="text-center mb-6">
                <h1 className="font-display text-2xl font-bold text-foreground">
                  Quên mật khẩu
                </h1>
                <p className="text-muted-foreground mt-1">
                  Nhập email để nhận mã xác nhận
                </p>
              </div>

              <form onSubmit={handleSendCode} className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-foreground mb-1 block">
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                      type="email"
                      placeholder="email@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  size="lg"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin mr-2" />
                      Đang gửi...
                    </>
                  ) : (
                    "Gửi mã xác nhận"
                  )}
                </Button>
              </form>
            </>
          )}

          {/* Step 2: Enter OTP */}
          {step === "otp" && (
            <>
              <button
                onClick={() => setStep("email")}
                className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-smooth mb-4"
              >
                <ArrowLeft className="h-4 w-4" />
                Quay lại
              </button>

              <div className="text-center mb-6">
                <h1 className="font-display text-2xl font-bold text-foreground">
                  Nhập mã xác nhận
                </h1>
                <p className="text-muted-foreground mt-1">
                  Mã 6 số đã được gửi đến{" "}
                  <span className="text-primary">{email}</span>
                </p>
              </div>

              <form onSubmit={handleVerifyCode} className="space-y-6">
                <OTPInput value={otp} onChange={setOtp} disabled={isLoading} />

                <Button
                  type="submit"
                  className="w-full"
                  size="lg"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin mr-2" />
                      Đang xác nhận...
                    </>
                  ) : (
                    "Xác nhận"
                  )}
                </Button>
              </form>

              <button
                onClick={() => sendResetCode(email)}
                className="w-full text-center text-sm text-primary hover:text-primary/80 transition-smooth mt-4"
              >
                Gửi lại mã xác nhận
              </button>
            </>
          )}

          {/* Step 3: New Password */}
          {step === "password" && (
            <>
              <div className="text-center mb-6">
                <h1 className="font-display text-2xl font-bold text-foreground">
                  Đặt mật khẩu mới
                </h1>
                <p className="text-muted-foreground mt-1">
                  Tạo mật khẩu mới cho tài khoản của bạn
                </p>
              </div>

              <form onSubmit={handleResetPassword} className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-foreground mb-1 block">
                    Mật khẩu mới
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pl-10 pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-smooth"
                    >
                      {showPassword ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-foreground mb-1 block">
                    Xác nhận mật khẩu
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  size="lg"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin mr-2" />
                      Đang xử lý...
                    </>
                  ) : (
                    "Đặt lại mật khẩu"
                  )}
                </Button>
              </form>
            </>
          )}

          {/* Step 4: Success */}
          {step === "success" && (
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-secondary/20 flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="h-8 w-8 text-secondary" />
              </div>
              <h1 className="font-display text-2xl font-bold text-foreground">
                Thành công!
              </h1>
              <p className="text-muted-foreground mt-2 mb-6">
                Mật khẩu của bạn đã được đặt lại. Hãy đăng nhập với mật khẩu
                mới.
              </p>
              <Button
                onClick={() => navigate("/login")}
                className="w-full"
                size="lg"
              >
                Đăng nhập
              </Button>
            </div>
          )}

          {/* Back to Login */}
          {step !== "success" && (
            <p className="text-center text-sm text-muted-foreground mt-6">
              Nhớ mật khẩu?{" "}
              <Link
                to="/login"
                className="text-primary font-medium hover:text-primary/80 transition-smooth"
              >
                Đăng nhập
              </Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
