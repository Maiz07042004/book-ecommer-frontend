import { useState, useEffect, useRef } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { bookApi, authorApi, categoryApi, publisherApi } from "@/api/bookApi";
import { imageApi } from "@/api/imageApi";
import { inventoryApi } from "@/api/inventoryApi";
import type {
  BookItem,
  BookCreateDTO,
  BookUpdateDTO,
  Author,
  Category,
  Publisher,
} from "@/types/book";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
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
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  Upload,
  ImageIcon,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

interface FormData {
  title: string;
  description: string;
  price: number;
  salePrice: number;
  publishYear: number;
  publisherId: string;
  authorIds: string[];
  categoryIds: string[];
  quantity: number;
  status: string;
}

const defaultBookForm: FormData = {
  title: "",
  description: "",
  price: 0,
  salePrice: 0,
  publishYear: new Date().getFullYear(),
  publisherId: "",
  authorIds: [],
  categoryIds: [],
  quantity: 0,
  status: "active",
};

interface ImageUpload {
  file: File;
  preview: string;
}

export default function AdminBooks() {
  const [books, setBooks] = useState<BookItem[]>([]);
  const [authors, setAuthors] = useState<Author[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [publishers, setPublishers] = useState<Publisher[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<BookItem | null>(null);
  const [formData, setFormData] = useState<FormData>(defaultBookForm);
  const [imageUploads, setImageUploads] = useState<ImageUpload[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Quick create states
  const [showNewPublisher, setShowNewPublisher] = useState(false);
  const [showNewAuthor, setShowNewAuthor] = useState(false);
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [newPublisherName, setNewPublisherName] = useState("");
  const [newAuthorName, setNewAuthorName] = useState("");
  const [newCategoryName, setNewCategoryName] = useState("");
  const [quickCreateLoading, setQuickCreateLoading] = useState(false);

  // Fetch books, authors, categories, publishers from API
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [booksRes, authorsRes, categoriesRes, publishersRes] =
          await Promise.all([
            bookApi.list({ limit: 100 }),
            authorApi.list({ limit: 100 }),
            categoryApi.list({ limit: 100 }),
            publisherApi.list({ limit: 100 }),
          ]);
        setBooks(booksRes.books);
        setAuthors(authorsRes.authors);
        setCategories(categoriesRes.categories);
        setPublishers(publishersRes.publishers);
      } catch (error) {
        console.error("Error fetching data:", error);
        toast.error("Không thể tải dữ liệu");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredBooks = books.filter((book) =>
    book.title?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(price);
  };

  const resetForm = () => {
    setFormData(defaultBookForm);
    setEditingBook(null);
    setImageUploads([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file) => {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Kích thước ảnh không được vượt quá 5MB");
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setImageUploads((prev) => [
          ...prev,
          {
            file,
            preview: reader.result as string,
          },
        ]);
      };
      reader.readAsDataURL(file);
    });

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const removeImage = (index: number) => {
    setImageUploads((prev) => prev.filter((_, i) => i !== index));
  };

  const handleOpenDialog = async (book?: BookItem) => {
    if (book) {
      setEditingBook(book);
      setIsDialogOpen(true);

      // Fetch full book details to get authorIds, categoryIds, publisherId
      try {
        const detail = await bookApi.get(book.id);
        console.log("Book detail response:", detail);

        // Match author names to IDs (book.authors from list has names)
        const authorNames = book.authors || [];
        const matchedAuthorIds = authors
          .filter((a) => authorNames.includes(a.name))
          .map((a) => a.id);

        // Match category names to IDs (book.categories from list has names)
        const categoryNames = book.categories || [];
        const matchedCategoryIds = categories
          .filter((c) => categoryNames.includes(c.name))
          .map((c) => c.id);

        console.log("Author names from list:", authorNames);
        console.log("Matched authorIds:", matchedAuthorIds);

        setFormData({
          title: detail.book.title || "",
          description: detail.book.description || "",
          price: detail.book.price || 0,
          salePrice: detail.book.salePrice || 0,
          publishYear: detail.book.publishYear || new Date().getFullYear(),
          publisherId: detail.book.publisherId || "",
          authorIds: matchedAuthorIds,
          categoryIds: matchedCategoryIds,
          quantity: detail.inventory?.quantity || 0,
          status: detail.book.status || "active",
        });
        if (detail.images && detail.images.length > 0) {
          const primaryImage =
            detail.images.find((img) => img.isPrimary) || detail.images[0];
          setImageUploads([
            { file: undefined as unknown as File, preview: primaryImage.url },
          ]);
        }
      } catch (error) {
        console.error("Error fetching book detail:", error);
        // Fallback to basic info from list
        setFormData({
          title: book.title || "",
          description: "",
          price: book.price || 0,
          salePrice: book.salePrice || 0,
          publishYear: book.publishYear || new Date().getFullYear(),
          publisherId: "",
          authorIds: [],
          categoryIds: [],
          quantity: book.quantity || 0,
          status: book.status || "active",
        });
        if (book.image) {
          setImageUploads([
            { file: undefined as unknown as File, preview: book.image },
          ]);
        }
      }
    } else {
      resetForm();
      setIsDialogOpen(true);
    }
  };

  const uploadImages = async (): Promise<{ uploadToken: string }[]> => {
    const uploadedImages: { uploadToken: string }[] = [];

    for (const upload of imageUploads) {
      if (!upload.file) continue;

      try {
        const uploadToken = await imageApi.getUploadToken();
        const result = await imageApi.uploadToCloudinary(
          upload.file,
          uploadToken
        );
        uploadedImages.push({
          uploadToken: `${result.publicId}`,
        });
      } catch (error) {
        console.error("Error uploading image:", error);
        throw new Error("Không thể tải ảnh lên");
      }
    }

    return uploadedImages;
  };

  const handleSubmit = async () => {
    if (!formData.title || !formData.salePrice) {
      toast.error("Vui lòng điền đầy đủ thông tin bắt buộc");
      return;
    }

    try {
      setActionLoading(true);

      if (editingBook) {
        const updateData: BookUpdateDTO = {
          title: formData.title,
          description: formData.description || undefined,
          price: formData.price,
          salePrice: formData.salePrice,
          publishYear: formData.publishYear,
          publisherId: formData.publisherId || undefined,
          authorIds:
            formData.authorIds.length > 0 ? formData.authorIds : undefined,
          categoryIds:
            formData.categoryIds.length > 0 ? formData.categoryIds : undefined,
          status: formData.status,
        };
        await bookApi.update(editingBook.id, updateData);

        // Update inventory if quantity changed
        if (formData.quantity >= 0) {
          await inventoryApi.updateQuantity({
            bookId: editingBook.id,
            quantity: formData.quantity,
          });
        }

        const data = await bookApi.list({ limit: 100 });
        setBooks(data.books);
        toast.success("Cập nhật sách thành công");
      } else {
        let images: { uploadToken: string }[] = [];
        if (imageUploads.length > 0 && imageUploads.some((u) => u.file)) {
          images = await uploadImages();
        }

        const createData: BookCreateDTO = {
          title: formData.title,
          description: formData.description || undefined,
          price: formData.price,
          salePrice: formData.salePrice,
          publishYear: formData.publishYear,
          publisherId: formData.publisherId || undefined,
          authorIds:
            formData.authorIds.length > 0 ? formData.authorIds : undefined,
          categoryIds:
            formData.categoryIds.length > 0 ? formData.categoryIds : undefined,
          inventory: { quantity: formData.quantity },
          images: images.length > 0 ? images : undefined,
        };
        await bookApi.create(createData);

        const data = await bookApi.list({ limit: 100 });
        setBooks(data.books);
        toast.success("Thêm sách thành công");
      }

      setIsDialogOpen(false);
      resetForm();
    } catch (error) {
      console.error("Error saving book:", error);
      toast.error("Không thể lưu sách");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Bạn có chắc muốn xóa sách này?")) return;

    try {
      setActionLoading(true);
      await bookApi.delete(id);
      setBooks((prev) => prev.filter((b) => b.id !== id));
      toast.success("Xóa sách thành công");
    } catch (error) {
      console.error("Error deleting book:", error);
      toast.error("Không thể xóa sách");
    } finally {
      setActionLoading(false);
    }
  };

  const toggleAuthor = (authorId: string) => {
    setFormData((prev) => ({
      ...prev,
      authorIds: prev.authorIds.includes(authorId)
        ? prev.authorIds.filter((id) => id !== authorId)
        : [...prev.authorIds, authorId],
    }));
  };

  const toggleCategory = (categoryId: string) => {
    setFormData((prev) => ({
      ...prev,
      categoryIds: prev.categoryIds.includes(categoryId)
        ? prev.categoryIds.filter((id) => id !== categoryId)
        : [...prev.categoryIds, categoryId],
    }));
  };

  // Quick create handlers
  const handleQuickCreatePublisher = async () => {
    if (!newPublisherName.trim()) {
      toast.error("Vui lòng nhập tên nhà xuất bản");
      return;
    }
    try {
      setQuickCreateLoading(true);
      const result = await publisherApi.create({
        name: newPublisherName.trim(),
      });
      console.log("Publisher create result:", result);

      // Refresh publishers list from API to get the complete data
      const publishersRes = await publisherApi.list({ limit: 100 });
      setPublishers(publishersRes.publishers);

      // Find the newly created publisher and select it
      const createdPublisher = publishersRes.publishers.find(
        (p) => p.name === newPublisherName.trim()
      );
      if (createdPublisher) {
        setFormData((prev) => ({ ...prev, publisherId: createdPublisher.id }));
      }

      setNewPublisherName("");
      setShowNewPublisher(false);
      toast.success("Thêm nhà xuất bản thành công");
    } catch (error) {
      console.error("Error creating publisher:", error);
      toast.error("Không thể tạo nhà xuất bản");
    } finally {
      setQuickCreateLoading(false);
    }
  };

  const handleQuickCreateAuthor = async () => {
    if (!newAuthorName.trim()) {
      toast.error("Vui lòng nhập tên tác giả");
      return;
    }
    try {
      setQuickCreateLoading(true);
      const result = await authorApi.create({ name: newAuthorName.trim() });
      console.log("Author create result:", result);

      // Refresh authors list from API to get the complete data
      const authorsRes = await authorApi.list({ limit: 100 });
      setAuthors(authorsRes.authors);

      // Find the newly created author and select it
      const createdAuthor = authorsRes.authors.find(
        (a) => a.name === newAuthorName.trim()
      );
      if (createdAuthor) {
        setFormData((prev) => ({
          ...prev,
          authorIds: [...prev.authorIds, createdAuthor.id],
        }));
      }

      setNewAuthorName("");
      setShowNewAuthor(false);
      toast.success("Thêm tác giả thành công");
    } catch (error) {
      console.error("Error creating author:", error);
      toast.error("Không thể tạo tác giả");
    } finally {
      setQuickCreateLoading(false);
    }
  };

  const handleQuickCreateCategory = async () => {
    if (!newCategoryName.trim()) {
      toast.error("Vui lòng nhập tên danh mục");
      return;
    }
    try {
      setQuickCreateLoading(true);
      const result = await categoryApi.create({
        name: newCategoryName.trim(),
      });
      console.log("Category create result:", result);

      // Refresh categories list from API to get the complete data
      const categoriesRes = await categoryApi.list({ limit: 100 });
      setCategories(categoriesRes.categories);

      // Find the newly created category and select it
      const createdCategory = categoriesRes.categories.find(
        (c) => c.name === newCategoryName.trim()
      );
      if (createdCategory) {
        setFormData((prev) => ({
          ...prev,
          categoryIds: [...prev.categoryIds, createdCategory.id],
        }));
      }

      setNewCategoryName("");
      setShowNewCategory(false);
      toast.success("Thêm danh mục thành công");
    } catch (error) {
      console.error("Error creating category:", error);
      toast.error("Không thể tạo danh mục");
    } finally {
      setQuickCreateLoading(false);
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-500/20 text-green-700";
      case "inactive":
        return "bg-gray-500/20 text-gray-700";
      case "out_of_stock":
        return "bg-red-500/20 text-red-700";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "active":
        return "Đang bán";
      case "inactive":
        return "Tạm dừng";
      case "out_of_stock":
        return "Hết hàng";
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <AdminLayout title="Quản lý sách" description="Đang tải...">
        <div className="flex justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Quản lý sách" description={`${books.length} đầu sách`}>
      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Tìm kiếm sách..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => handleOpenDialog()}>
              <Plus className="h-4 w-4 mr-2" />
              Thêm sách
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingBook ? "Chỉnh sửa sách" : "Thêm sách mới"}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              {/* Title */}
              <div>
                <Label>Tên sách *</Label>
                <Input
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  placeholder="Đắc Nhân Tâm"
                />
              </div>

              {/* Description */}
              <div>
                <Label>Mô tả</Label>
                <Textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  rows={3}
                  placeholder="Mô tả về sách..."
                />
              </div>

              {/* Price, Sale Price, Publish Year */}
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>Giá gốc</Label>
                  <Input
                    type="number"
                    value={formData.price}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        price: Number(e.target.value),
                      })
                    }
                  />
                </div>
                <div>
                  <Label>Giá bán *</Label>
                  <Input
                    type="number"
                    value={formData.salePrice}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        salePrice: Number(e.target.value),
                      })
                    }
                  />
                </div>
                <div>
                  <Label>Năm xuất bản</Label>
                  <Input
                    type="number"
                    value={formData.publishYear}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        publishYear: Number(e.target.value),
                      })
                    }
                  />
                </div>
              </div>

              {/* Publisher */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <Label>Nhà xuất bản</Label>
                  <button
                    type="button"
                    onClick={() => setShowNewPublisher(!showNewPublisher)}
                    className="text-xs text-primary hover:underline flex items-center gap-1"
                  >
                    <Plus className="h-3 w-3" />
                    Thêm mới
                  </button>
                </div>
                {showNewPublisher ? (
                  <div className="flex gap-2">
                    <Input
                      value={newPublisherName}
                      onChange={(e) => setNewPublisherName(e.target.value)}
                      placeholder="Tên nhà xuất bản"
                      className="flex-1"
                      disabled={quickCreateLoading}
                    />
                    <Button
                      size="sm"
                      onClick={handleQuickCreatePublisher}
                      disabled={quickCreateLoading}
                    >
                      {quickCreateLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        "Lưu"
                      )}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setShowNewPublisher(false);
                        setNewPublisherName("");
                      }}
                      disabled={quickCreateLoading}
                    >
                      Hủy
                    </Button>
                  </div>
                ) : (
                  <Select
                    value={formData.publisherId}
                    onValueChange={(value) =>
                      setFormData({ ...formData, publisherId: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Chọn nhà xuất bản" />
                    </SelectTrigger>
                    <SelectContent>
                      {publishers.map((pub) => (
                        <SelectItem key={pub.id} value={pub.id}>
                          {pub.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>

              {/* Authors - Multi select */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <Label>Tác giả</Label>
                  <button
                    type="button"
                    onClick={() => setShowNewAuthor(!showNewAuthor)}
                    className="text-xs text-primary hover:underline flex items-center gap-1"
                  >
                    <Plus className="h-3 w-3" />
                    Thêm mới
                  </button>
                </div>
                {showNewAuthor && (
                  <div className="flex gap-2 mb-2">
                    <Input
                      value={newAuthorName}
                      onChange={(e) => setNewAuthorName(e.target.value)}
                      placeholder="Tên tác giả"
                      className="flex-1"
                      disabled={quickCreateLoading}
                    />
                    <Button
                      size="sm"
                      onClick={handleQuickCreateAuthor}
                      disabled={quickCreateLoading}
                    >
                      {quickCreateLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        "Lưu"
                      )}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setShowNewAuthor(false);
                        setNewAuthorName("");
                      }}
                      disabled={quickCreateLoading}
                    >
                      Hủy
                    </Button>
                  </div>
                )}
                <div className="border rounded-md p-3 max-h-32 overflow-y-auto space-y-2">
                  {authors.length > 0 ? (
                    authors.map((author) => (
                      <div
                        key={author.id}
                        className="flex items-center space-x-2"
                      >
                        <Checkbox
                          id={`author-${author.id}`}
                          checked={formData.authorIds.includes(author.id)}
                          onCheckedChange={() => toggleAuthor(author.id)}
                        />
                        <label
                          htmlFor={`author-${author.id}`}
                          className="text-sm cursor-pointer"
                        >
                          {author.name}
                        </label>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      Không có tác giả
                    </p>
                  )}
                </div>
                {formData.authorIds.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {formData.authorIds.map((id) => {
                      const author = authors.find((a) => a.id === id);
                      return author ? (
                        <Badge key={id} variant="secondary" className="text-xs">
                          {author.name}
                        </Badge>
                      ) : null;
                    })}
                  </div>
                )}
              </div>

              {/* Categories - Multi select */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <Label>Danh mục</Label>
                  <button
                    type="button"
                    onClick={() => setShowNewCategory(!showNewCategory)}
                    className="text-xs text-primary hover:underline flex items-center gap-1"
                  >
                    <Plus className="h-3 w-3" />
                    Thêm mới
                  </button>
                </div>
                {showNewCategory && (
                  <div className="flex gap-2 mb-2">
                    <Input
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      placeholder="Tên danh mục"
                      className="flex-1"
                      disabled={quickCreateLoading}
                    />
                    <Button
                      size="sm"
                      onClick={handleQuickCreateCategory}
                      disabled={quickCreateLoading}
                    >
                      {quickCreateLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        "Lưu"
                      )}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setShowNewCategory(false);
                        setNewCategoryName("");
                      }}
                      disabled={quickCreateLoading}
                    >
                      Hủy
                    </Button>
                  </div>
                )}
                <div className="border rounded-md p-3 max-h-32 overflow-y-auto space-y-2">
                  {categories.length > 0 ? (
                    categories.map((cat) => (
                      <div key={cat.id} className="flex items-center space-x-2">
                        <Checkbox
                          id={`cat-${cat.id}`}
                          checked={formData.categoryIds.includes(cat.id)}
                          onCheckedChange={() => toggleCategory(cat.id)}
                        />
                        <label
                          htmlFor={`cat-${cat.id}`}
                          className="text-sm cursor-pointer"
                        >
                          {cat.name}
                        </label>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      Không có danh mục
                    </p>
                  )}
                </div>
                {formData.categoryIds.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {formData.categoryIds.map((id) => {
                      const cat = categories.find((c) => c.id === id);
                      return cat ? (
                        <Badge key={id} variant="secondary" className="text-xs">
                          {cat.name}
                        </Badge>
                      ) : null;
                    })}
                  </div>
                )}
              </div>

              {/* Quantity */}
              <div>
                <Label>Số lượng tồn kho</Label>
                <Input
                  type="number"
                  value={formData.quantity}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      quantity: Number(e.target.value),
                    })
                  }
                  min={0}
                />
              </div>

              {/* Images (only for create) */}
              {!editingBook && (
                <div>
                  <Label>Ảnh bìa</Label>
                  <div className="space-y-3">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageSelect}
                      className="hidden"
                      id="book-cover-upload"
                    />
                    <label
                      htmlFor="book-cover-upload"
                      className="flex items-center justify-center gap-2 w-full h-10 px-4 border border-dashed border-border rounded-md cursor-pointer hover:bg-muted/50 transition-colors"
                    >
                      <Upload className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">
                        Chọn ảnh (tối đa 5MB)
                      </span>
                    </label>

                    {imageUploads.length > 0 && (
                      <div className="flex gap-2 flex-wrap">
                        {imageUploads.map((img, index) => (
                          <div
                            key={index}
                            className="relative w-16 h-20 rounded overflow-hidden border border-border group"
                          >
                            <img
                              src={img.preview}
                              alt={`Preview ${index + 1}`}
                              className="w-full h-full object-cover"
                            />
                            <button
                              type="button"
                              title="Xóa ảnh"
                              onClick={() => removeImage(index)}
                              className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
                            >
                              <Trash2 className="h-4 w-4 text-white" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {imageUploads.length === 0 && (
                      <div className="w-16 h-20 rounded border border-dashed border-border flex items-center justify-center bg-muted/30">
                        <ImageIcon className="h-6 w-6 text-muted-foreground" />
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Status (only for edit) */}
              {editingBook && (
                <div>
                  <Label>Trạng thái</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value) =>
                      setFormData({ ...formData, status: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Đang bán</SelectItem>
                      <SelectItem value="inactive">Tạm dừng</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              <Button
                onClick={handleSubmit}
                className="w-full"
                disabled={actionLoading}
              >
                {actionLoading && (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                )}
                {editingBook ? "Cập nhật" : "Thêm mới"}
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
                  Sách
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                  Tác giả
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                  Danh mục
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                  Giá bán
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                  Tồn kho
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
              {filteredBooks.map((book) => (
                <tr key={book.id} className="border-t border-border">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      {book.image ? (
                        <img
                          src={book.image}
                          alt={book.title}
                          className="w-10 h-14 object-cover rounded"
                        />
                      ) : (
                        <div className="w-10 h-14 bg-muted rounded flex items-center justify-center">
                          <ImageIcon className="h-4 w-4 text-muted-foreground" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <span className="font-medium line-clamp-1">
                          {book.title}
                        </span>
                        {book.publishYear && (
                          <span className="text-xs text-muted-foreground block">
                            {book.publishYear}
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-sm text-muted-foreground">
                    {book.authors && book.authors.length > 0 ? (
                      <span className="line-clamp-2">
                        {book.authors.join(", ")}
                      </span>
                    ) : (
                      <span className="text-muted-foreground/50">-</span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    {book.categories && book.categories.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {book.categories.slice(0, 2).map((cat, idx) => (
                          <Badge
                            key={idx}
                            variant="secondary"
                            className="text-xs"
                          >
                            {cat}
                          </Badge>
                        ))}
                        {book.categories.length > 2 && (
                          <Badge variant="outline" className="text-xs">
                            +{book.categories.length - 2}
                          </Badge>
                        )}
                      </div>
                    ) : (
                      <span className="text-muted-foreground/50 text-sm">
                        -
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-primary font-medium">
                      {formatPrice(book.salePrice)}
                    </span>
                    {book.price > book.salePrice && (
                      <span className="text-xs text-muted-foreground line-through block">
                        {formatPrice(book.price)}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <div className="text-sm">
                      <span className="font-medium">{book.quantity ?? 0}</span>
                      {
                        <span className="text-amber-600 text-xs block">
                          Đã đặt: {book.reservedQuantity}
                        </span>
                      }
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <Badge className={getStatusStyle(book.status)}>
                      {getStatusLabel(book.status)}
                    </Badge>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleOpenDialog(book)}
                        title="Chỉnh sửa"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(book.id)}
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
