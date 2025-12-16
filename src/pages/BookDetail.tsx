import { useParams, useNavigate, Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/store/cartStore";
import bookApi, { authorApi, categoryApi, publisherApi } from "@/api/bookApi";
import type { BookDetail, Author, Publisher, Category } from "@/types/book";
import { toast } from "sonner";
import {
  ShoppingCart,
  Heart,
  Share2,
  ArrowLeft,
  Truck,
  Shield,
  RotateCcw,
  Minus,
  Plus,
  Loader2,
  User,
  Building2,
  Tag,
} from "lucide-react";

export default function BookDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quantity, setQuantity] = useState(1);
  const [bookDetail, setBookDetail] = useState<BookDetail | null>(null);
  const [authors, setAuthors] = useState<Author[]>([]);
  const [publisher, setPublisher] = useState<Publisher | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const addToCart = useCartStore((state) => state.addToCart);

  // Fetch book detail and related data from API
  useEffect(() => {
    const fetchBookDetail = async () => {
      if (!id) return;

      try {
        setLoading(true);
        setError(null);

        // Fetch book detail
        const bookResponse = await bookApi.get(id);
        setBookDetail(bookResponse);
        console.log(bookResponse);

        // Fetch publisher if exists
        if (bookResponse.book.publisherId) {
          try {
            const publisherData = await publisherApi.get(
              bookResponse.book.publisherId
            );
            setPublisher(publisherData);
          } catch (err) {
            console.error("Error fetching publisher:", err);
          }
        }

        // Fetch authors by book id
        try {
          const authors = await authorApi.getAuthorsByBookId(
            bookResponse.book.id
          );
          setAuthors(authors);
        } catch (err) {
          console.error("Error fetching authors:", err);
        }

        // Fetch categories
        try {
          const categories = await categoryApi.getCategoryByBookId(
            bookResponse.book.id
          );
          setCategories(categories);
        } catch (err) {
          console.error("Error fetching categories:", err);
        }
      } catch (err) {
        console.error("Error fetching book detail:", err);
        setError("Không thể tải thông tin sách");
      } finally {
        setLoading(false);
      }
    };

    fetchBookDetail();
  }, [id]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(price);
  };

  const handleAddToCart = async () => {
    if (!bookDetail) return;
    await addToCart(bookDetail.book.id, quantity);
    toast.success(
      `Đã thêm ${quantity} "${bookDetail.book.title}" vào giỏ hàng`
    );
  };

  const handleBuyNow = async () => {
    if (!bookDetail) return;
    await addToCart(bookDetail.book.id, quantity);
    navigate("/cart");
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header showSearch={false} />
        <main className="container mx-auto px-4 py-16 text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
          <p className="text-muted-foreground mt-4">
            Đang tải thông tin sách...
          </p>
        </main>
        <Footer />
      </div>
    );
  }

  // Error state
  if (error || !bookDetail) {
    return (
      <div className="min-h-screen bg-background">
        <Header showSearch={false} />
        <div className="container mx-auto px-4 py-16 text-center">
          <h1 className="font-display text-2xl font-bold">
            {error || "Không tìm thấy sách"}
          </h1>
          <Button onClick={() => navigate("/")} className="mt-4">
            Về trang chủ
          </Button>
        </div>
        <Footer />
      </div>
    );
  }

  const { book, images, inventory } = bookDetail;

  // Find primary image or use first one
  const primaryImage = images.find((img) => img.isPrimary) || images[0];
  const displayImages =
    images.length > 0
      ? images
      : [{ url: "/placeholder-book.png", isPrimary: true }];

  // Calculate discount
  const discount =
    book.salePrice < book.price
      ? Math.round(((book.price - book.salePrice) / book.price) * 100)
      : 0;

  // Check stock availability
  const availableQuantity =
    inventory.quantity - (inventory.reservedQuantity || 0);
  const isOutOfStock = availableQuantity <= 0;

  return (
    <div className="min-h-screen bg-background">
      <Header showSearch={false} />

      <main className="container mx-auto px-4 py-8">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-smooth mb-6"
        >
          <ArrowLeft className="h-5 w-5" />
          Quay lại
        </button>

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Book Images */}
          <div className="animate-fade-in">
            {/* Main Image */}
            <div className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-muted shadow-card">
              <img
                src={displayImages[selectedImage]?.url || primaryImage?.url}
                alt={book.title}
                className="w-full h-full object-cover"
              />
              {discount > 0 && (
                <span className="absolute top-4 left-4 bg-destructive text-destructive-foreground text-sm font-bold px-3 py-1.5 rounded-lg">
                  -{discount}%
                </span>
              )}
            </div>

            {/* Image Thumbnails */}
            {displayImages.length > 1 && (
              <div className="flex gap-2 mt-4 overflow-x-auto">
                {displayImages.map((img, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`shrink-0 w-20 h-24 rounded-lg overflow-hidden border-2 transition-smooth ${
                      selectedImage === index
                        ? "border-primary"
                        : "border-transparent hover:border-muted-foreground"
                    }`}
                  >
                    <img
                      src={img.url}
                      alt={`${book.title} - ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Book Info */}
          <div className="animate-fade-in-up">
            {/* Categories */}
            {categories.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-3">
                {categories.map((category) => (
                  <span
                    key={category.id}
                    className="inline-flex items-center gap-1 px-3 py-1 bg-amber/10 text-amber text-sm font-medium rounded-full"
                  >
                    <Tag className="h-3 w-3" />
                    {category.name}
                  </span>
                ))}
              </div>
            )}

            <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground">
              {book.title}
            </h1>

            {/* Authors */}
            {authors.length > 0 && (
              <div className="flex items-center gap-2 mt-3 text-muted-foreground">
                <User className="h-4 w-4" />
                <span>Tác giả:</span>
                <span className="text-foreground font-medium">
                  {authors.map((a) => a.name).join(", ")}
                </span>
              </div>
            )}

            {/* Publisher */}
            {publisher && (
              <div className="flex items-center gap-2 mt-2 text-muted-foreground">
                <Building2 className="h-4 w-4" />
                <span>Nhà xuất bản:</span>
                <span className="text-foreground font-medium">
                  {publisher.name}
                </span>
              </div>
            )}

            {/* Stock Status */}
            <div className="mt-4">
              {isOutOfStock ? (
                <span className="text-destructive font-medium">Hết hàng</span>
              ) : (
                <span className="text-secondary font-medium">
                  Còn {availableQuantity} sản phẩm
                </span>
              )}
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3 mt-4">
              <span className="text-3xl font-bold text-primary">
                {formatPrice(book.salePrice)}
              </span>
              {book.salePrice < book.price && (
                <span className="text-xl text-muted-foreground line-through">
                  {formatPrice(book.price)}
                </span>
              )}
            </div>

            {/* Quantity */}
            <div className="flex items-center gap-4 mt-6">
              <span className="text-sm font-medium">Số lượng:</span>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1}
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <span className="w-12 text-center font-semibold">
                  {quantity}
                </span>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() =>
                    setQuantity(Math.min(availableQuantity, quantity + 1))
                  }
                  disabled={quantity >= availableQuantity}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 mt-6">
              <Button
                variant="accent"
                size="lg"
                onClick={handleBuyNow}
                className="flex-1"
                disabled={isOutOfStock}
              >
                Mua ngay
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={handleAddToCart}
                className="flex-1"
                disabled={isOutOfStock}
              >
                <ShoppingCart className="h-5 w-5 mr-2" />
                Thêm vào giỏ
              </Button>
            </div>

            {/* Extra Actions */}
            <div className="flex gap-4 mt-4">
              <button className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-smooth">
                <Heart className="h-5 w-5" />
                Yêu thích
              </button>
              <button className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-smooth">
                <Share2 className="h-5 w-5" />
                Chia sẻ
              </button>
            </div>

            {/* Features */}
            <div className="grid grid-cols-3 gap-4 mt-8 pt-8 border-t border-border">
              <div className="text-center">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto">
                  <Truck className="h-6 w-6 text-primary" />
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Miễn phí giao hàng
                </p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 rounded-xl bg-secondary/10 flex items-center justify-center mx-auto">
                  <Shield className="h-6 w-6 text-secondary" />
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Bảo đảm chính hãng
                </p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 rounded-xl bg-amber/10 flex items-center justify-center mx-auto">
                  <RotateCcw className="h-6 w-6 text-amber" />
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Đổi trả 7 ngày
                </p>
              </div>
            </div>

            {/* Description */}
            {book.description && (
              <div className="mt-8 pt-8 border-t border-border">
                <h3 className="font-display text-xl font-bold mb-4">
                  Mô tả sách
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {book.description}
                </p>
              </div>
            )}

            {/* Book Details */}
            <div className="mt-8 pt-8 border-t border-border">
              <h3 className="font-display text-xl font-bold mb-4">
                Thông tin chi tiết
              </h3>
              <dl className="grid grid-cols-2 gap-4">
                {publisher && (
                  <div>
                    <dt className="text-sm text-muted-foreground">
                      Nhà xuất bản
                    </dt>
                    <dd className="font-medium">
                      {publisher.name}
                      {publisher.website && (
                        <>
                          {" · "}
                          <a
                            href={publisher.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-primary hover:underline"
                          >
                            Website
                          </a>
                        </>
                      )}
                    </dd>
                  </div>
                )}
                {book.publishYear && (
                  <div>
                    <dt className="text-sm text-muted-foreground">
                      Năm xuất bản
                    </dt>
                    <dd className="font-medium">{book.publishYear}</dd>
                  </div>
                )}
                {authors.length > 0 && (
                  <div className="col-span-2">
                    <dt className="text-sm text-muted-foreground mb-2">
                      Tác giả
                    </dt>
                    <dd className="space-y-2">
                      {authors.map((author) => (
                        <div
                          key={author.id}
                          className="bg-muted/50 p-3 rounded-lg"
                        >
                          <p className="font-medium">{author.name}</p>
                          {author.bio && (
                            <p className="text-sm text-muted-foreground mt-1">
                              {author.bio}
                            </p>
                          )}
                          {author.bookCount !== undefined &&
                            author.bookCount > 0 && (
                              <p className="text-xs text-primary mt-1">
                                {author.bookCount} sách
                              </p>
                            )}
                        </div>
                      ))}
                    </dd>
                  </div>
                )}
                <div>
                  <dt className="text-sm text-muted-foreground">Loại</dt>
                  <dd className="font-medium capitalize">
                    {categories.map((category) => category.name).join(", ")}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
