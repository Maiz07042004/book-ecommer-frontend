import { useState, useEffect, useCallback } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { BookCard } from "@/components/BookCard";
import { CategoryFilter } from "@/components/CategoryFilter";
import {
  Sparkles,
  TrendingUp,
  BookOpen,
  Filter,
  X,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import bookApi, { authorApi, categoryApi, publisherApi } from "@/api/bookApi";
import type { BookItem, Author, Category, Publisher } from "@/types/book";

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [authorFilter, setAuthorFilter] = useState("all");
  const [publisherFilter, setPublisherFilter] = useState("all");
  const [showFilters, setShowFilters] = useState(false);
  const [books, setBooks] = useState<BookItem[]>([]);
  const [totalBooks, setTotalBooks] = useState(0);
  const [paging, setPaging] = useState({ page: 1, limit: 12 });
  const [authors, setAuthors] = useState<Author[]>([]);
  const [publishers, setPublishers] = useState<Publisher[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);

  // Debounce search query - chờ 500ms sau khi user ngừng gõ
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch metadata (authors, publishers, categories) - chỉ chạy 1 lần
  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        const [authorsRes, publishersRes, categoriesRes] = await Promise.all([
          authorApi.list({ limit: 100 }),
          publisherApi.list({ limit: 100 }),
          categoryApi.list({ limit: 100 }),
        ]);
        setAuthors(authorsRes.authors);
        setPublishers(publishersRes.publishers);
        setCategories(categoriesRes.categories);
      } catch (error) {
        console.error("Failed to fetch metadata:", error);
      }
    };

    fetchMetadata();
  }, []);

  // Fetch books - chạy khi filter/search/paging thay đổi
  useEffect(() => {
    const fetchBooks = async () => {
      setLoading(true);
      const params = {
        page: paging.page,
        limit: paging.limit,
        authorId: authorFilter !== "all" ? authorFilter : undefined,
        publisherId: publisherFilter !== "all" ? publisherFilter : undefined,
        categoryId: activeCategory !== "all" ? activeCategory : undefined,
        title: debouncedSearch || undefined,
      };

      try {
        const response = await bookApi.list(params);
        setBooks(response.books);
        setTotalBooks(response.books.length);
      } catch (error) {
        console.error("Failed to fetch books:", error);
        setBooks([]);
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, [
    paging.page,
    paging.limit,
    authorFilter,
    publisherFilter,
    activeCategory,
    debouncedSearch,
  ]);

  // Reset page về 1 khi filter thay đổi
  const handleFilterChange = useCallback(
    (setter: React.Dispatch<React.SetStateAction<string>>, value: string) => {
      setter(value);
      setPaging((prev) => ({ ...prev, page: 1 }));
    },
    []
  );

  const clearFilters = () => {
    setAuthorFilter("all");
    setPublisherFilter("all");
    setActiveCategory("all");
    setSearchQuery("");
    setPaging({ page: 1, limit: 12 });
  };

  const hasActiveFilters =
    authorFilter !== "all" ||
    publisherFilter !== "all" ||
    activeCategory !== "all" ||
    searchQuery !== "";

  return (
    <div className="min-h-screen bg-background">
      <Header onSearch={setSearchQuery} />

      <main>
        {/* Hero Section */}
        <section className="bg-gradient-hero py-12 md:py-20">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center animate-fade-in-up">
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber/10 text-amber font-medium text-sm mb-6">
                <Sparkles className="h-4 w-4" />
                Miễn phí vận chuyển cho đơn từ 30.000đ
              </span>
              <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-tight">
                Khám phá thế giới
                <span className="block text-primary">qua từng trang sách</span>
              </h1>
              <p className="text-lg text-muted-foreground mt-4 max-w-xl mx-auto">
                Hàng ngàn đầu sách từ văn học, kinh tế, tâm lý đến khoa học.
              </p>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="py-8 border-b border-border">
          <div className="container mx-auto px-4">
            <div className="flex flex-wrap justify-center gap-8 md:gap-16">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-primary/10">
                  <BookOpen className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="font-display text-2xl font-bold text-foreground">
                    10,000+
                  </p>
                  <p className="text-sm text-muted-foreground">Đầu sách</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-secondary/10">
                  <TrendingUp className="h-6 w-6 text-secondary" />
                </div>
                <div>
                  <p className="font-display text-2xl font-bold text-foreground">
                    50,000+
                  </p>
                  <p className="text-sm text-muted-foreground">Khách hàng</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-amber/10">
                  <Sparkles className="h-6 w-6 text-amber" />
                </div>
                <div>
                  <p className="font-display text-2xl font-bold text-foreground">
                    4.9/5
                  </p>
                  <p className="text-sm text-muted-foreground">Đánh giá</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Books Section */}
        <section className="py-12">
          <div className="container mx-auto px-4">
            {/* Section Header */}
            <div className="flex flex-col gap-4 mb-8">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground">
                    Sách nổi bật
                  </h2>
                  <p className="text-muted-foreground mt-1">
                    {loading
                      ? "Đang tải..."
                      : `${totalBooks} sách được tìm thấy`}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowFilters(!showFilters)}
                  >
                    <Filter className="h-4 w-4 mr-2" />
                    Bộ lọc
                  </Button>
                  {hasActiveFilters && (
                    <Button variant="ghost" size="sm" onClick={clearFilters}>
                      <X className="h-4 w-4 mr-1" />
                      Xóa lọc
                    </Button>
                  )}
                </div>
              </div>

              {/* Filters */}
              {showFilters && (
                <div className="flex flex-wrap gap-4 p-4 bg-muted/50 rounded-xl animate-fade-in">
                  <Select
                    value={authorFilter}
                    onValueChange={(value) =>
                      handleFilterChange(setAuthorFilter, value)
                    }
                  >
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="Tác giả" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tất cả tác giả</SelectItem>
                      {authors.map((author) => (
                        <SelectItem key={author.id} value={author.id}>
                          {author.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select
                    value={publisherFilter}
                    onValueChange={(value) =>
                      handleFilterChange(setPublisherFilter, value)
                    }
                  >
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="Nhà xuất bản" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tất cả NXB</SelectItem>
                      {publishers.map((pub) => (
                        <SelectItem key={pub.id} value={pub.id}>
                          {pub.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* Category Filter */}
              <CategoryFilter
                categories={categories}
                activeCategory={activeCategory}
                onCategoryChange={(value) =>
                  handleFilterChange(setActiveCategory, value)
                }
              />
            </div>

            {/* Books Grid */}
            {loading ? (
              <div className="flex justify-center items-center py-16">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
              </div>
            ) : books.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {books.map((book, index) => (
                  <div
                    key={book.id}
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <BookCard book={book} />
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-16">
                <BookOpen className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-display text-xl font-semibold text-foreground">
                  Không tìm thấy sách
                </h3>
                <p className="text-muted-foreground mt-2">
                  Thử tìm kiếm với từ khóa khác hoặc chọn danh mục khác
                </p>
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
