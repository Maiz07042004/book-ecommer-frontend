import {
  BookOpen,
  Facebook,
  Instagram,
  Twitter,
  Mail,
  Phone,
  MapPin,
} from "lucide-react";
import { Link } from "react-router-dom";

export function Footer() {
  return (
    <footer className="bg-primary text-primary-foreground mt-16">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <Link to="/" className="flex items-center gap-2 mb-4">
              <BookOpen className="h-8 w-8 text-amber" />
              <span className="font-display text-2xl font-bold">BookStore</span>
            </Link>
            <p className="text-primary-foreground/80 text-sm leading-relaxed">
              Nơi tri thức gặp gỡ đam mê. Khám phá hàng ngàn đầu sách từ văn
              học, kinh tế đến khoa học.
            </p>
            <div className="flex gap-3 mt-4">
              <a
                href="#"
                className="p-2 rounded-full bg-primary-foreground/10 hover:bg-amber hover:text-accent-foreground transition-smooth"
              >
                <Facebook className="h-5 w-5" />
              </a>
              <a
                href="#"
                className="p-2 rounded-full bg-primary-foreground/10 hover:bg-amber hover:text-accent-foreground transition-smooth"
              >
                <Instagram className="h-5 w-5" />
              </a>
              <a
                href="#"
                className="p-2 rounded-full bg-primary-foreground/10 hover:bg-amber hover:text-accent-foreground transition-smooth"
              >
                <Twitter className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display text-lg font-semibold mb-4">
              Liên kết nhanh
            </h4>
            <ul className="space-y-2">
              <li>
                <Link
                  to="/"
                  className="text-primary-foreground/80 hover:text-amber transition-smooth"
                >
                  Trang chủ
                </Link>
              </li>
              <li>
                <Link
                  to="/"
                  className="text-primary-foreground/80 hover:text-amber transition-smooth"
                >
                  Sách mới
                </Link>
              </li>
              <li>
                <Link
                  to="/"
                  className="text-primary-foreground/80 hover:text-amber transition-smooth"
                >
                  Bán chạy
                </Link>
              </li>
              <li>
                <Link
                  to="/"
                  className="text-primary-foreground/80 hover:text-amber transition-smooth"
                >
                  Khuyến mãi
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="font-display text-lg font-semibold mb-4">
              Danh mục
            </h4>
            <ul className="space-y-2">
              <li>
                <Link
                  to="/"
                  className="text-primary-foreground/80 hover:text-amber transition-smooth"
                >
                  Văn học
                </Link>
              </li>
              <li>
                <Link
                  to="/"
                  className="text-primary-foreground/80 hover:text-amber transition-smooth"
                >
                  Kinh tế
                </Link>
              </li>
              <li>
                <Link
                  to="/"
                  className="text-primary-foreground/80 hover:text-amber transition-smooth"
                >
                  Tâm lý
                </Link>
              </li>
              <li>
                <Link
                  to="/"
                  className="text-primary-foreground/80 hover:text-amber transition-smooth"
                >
                  Thiếu nhi
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-display text-lg font-semibold mb-4">Liên hệ</h4>
            <ul className="space-y-3">
              <li className="flex items-center gap-2 text-primary-foreground/80">
                <MapPin className="h-4 w-4 text-amber" />
                <span className="text-sm">
                  16 Võ Nguyên Giáp, Điện Bàn Đông,Đà Nẵng
                </span>
              </li>
              <li className="flex items-center gap-2 text-primary-foreground/80">
                <Phone className="h-4 w-4 text-amber" />
                <span className="text-sm">0364933757</span>
              </li>
              <li className="flex items-center gap-2 text-primary-foreground/80">
                <Mail className="h-4 w-4 text-amber" />
                <span className="text-sm">dangmai19112016@gmail.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-primary-foreground/20 mt-8 pt-8 text-center">
          <p className="text-sm text-primary-foreground/60">
            © 2024 BookStore. Tất cả quyền được bảo lưu.
          </p>
        </div>
      </div>
    </footer>
  );
}
