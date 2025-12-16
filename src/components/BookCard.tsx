import { Link } from "react-router-dom";
import { Star, ShoppingCart } from "lucide-react";
import { Book } from "@/data/books";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/store/cartStore";
import { toast } from "sonner";
import { BookItem } from "@/types/book";

interface BookCardProps {
  book: BookItem;
}

export function BookCard({ book }: BookCardProps) {
  const addToCart = useCartStore((state) => state.addToCart);

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    await addToCart(book.id);
    toast.success(`Đã thêm "${book.title}" vào giỏ hàng`);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(price);
  };

  const discount = book.salePrice
    ? Math.round(((book.price - book.salePrice) / book.price) * 100)
    : 0;

  return (
    <Link to={`/book/${book.id}`}>
      <article className="group bg-card rounded-xl overflow-hidden shadow-soft hover:shadow-hover transition-smooth animate-fade-in">
        {/* Cover Image */}
        <div className="relative aspect-[3/4] overflow-hidden bg-muted">
          <img
            src={book.image}
            alt={book.title}
            className="w-full h-full object-cover transition-smooth group-hover:scale-105"
          />
          {discount > 0 && (
            <span className="absolute top-3 left-3 bg-destructive text-destructive-foreground text-xs font-bold px-2 py-1 rounded-md">
              -{discount}%
            </span>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal/60 to-transparent opacity-0 group-hover:opacity-100 transition-smooth" />
          <Button
            variant="accent"
            size="sm"
            onClick={handleAddToCart}
            className="absolute bottom-3 left-1/2 -translate-x-1/2 translate-y-full group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-smooth"
          >
            <ShoppingCart className="h-4 w-4 mr-2" />
            Thêm vào giỏ
          </Button>
        </div>

        {/* Content */}
        <div className="p-4">
          <span className="text-xs font-medium text-amber uppercase tracking-wide">
            {book.categories?.join(", ")}
          </span>
          <h3 className="font-display text-lg font-semibold text-foreground mt-1 line-clamp-2 group-hover:text-primary transition-smooth">
            {book.title}
          </h3>
          <p className="text-sm text-muted-foreground mt-1">
            {book.authors?.join(", ")}
          </p>

          {/* Rating */}
          <div className="flex items-center gap-1 mt-2">
            <Star className="h-4 w-4 fill-amber text-amber" />
            {/* <span className="text-sm font-medium">{book.rating}</span> */}
            {/* <span className="text-xs text-muted-foreground">
              ({book.reviews.toLocaleString()} đánh giá)
            </span> */}
          </div>

          {/* Price */}
          <div className="flex items-center gap-2 mt-3">
            <span className="text-lg font-bold text-primary">
              {book.price !== book.salePrice
                ? formatPrice(book.salePrice)
                : formatPrice(book.price)}
            </span>
            {book.price !== book.salePrice && (
              <span className="text-sm text-muted-foreground line-through">
                {formatPrice(book.price)}
              </span>
            )}
          </div>
        </div>
      </article>
    </Link>
  );
}
