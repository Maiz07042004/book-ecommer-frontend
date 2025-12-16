import z, { string } from "zod";

export const BookListParamsSchema = z.object({
  page: z.number().optional(),
  limit: z.number().optional(),
  categoryId: z.string().optional(),
  authorId: z.string().optional(),
  publisherId: z.string().optional(),
  minPrice: z.number().optional(),
  maxPrice: z.number().optional(),
  sort: z.string().optional(),
  title: z.string().optional(),
});
export type BookListParams = z.infer<typeof BookListParamsSchema>;

export const BookItemSchema = z.object({
  id: z.string(),
  title: z.string(),
  slug: z.string(),
  description: z.string().optional(),
  publishYear: z.number().optional(),
  authors: z.array(z.string()).optional(),
  categories: z.array(z.string()).optional(),
  publisher: z.string().optional(),
  price: z.number(),
  salePrice: z.number(),
  status: z.string(),
  image: z.string().nullable().optional(),
  quantity: z.number().optional(),
  reservedQuantity: z.number().optional(),
});
export type BookItem = z.infer<typeof BookItemSchema>;

export const AuthorSchema = z.object({
  id: z.string(),
  name: z.string(),
  bio: z.string().optional(),
  bookCount: z.number().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type Author = z.infer<typeof AuthorSchema>;

export const PublisherSchema = z.object({
  id: z.string(),
  name: z.string(),
  address: z.string().optional(),
  website: z.string().optional(),
  bookCount: z.number().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type Publisher = z.infer<typeof PublisherSchema>;

export const CategorySchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
  parentId: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type Category = z.infer<typeof CategorySchema>;

// Full Book schema for detail view
export const BookSchema = z.object({
  id: z.string(),
  title: z.string(),
  slug: z.string(),
  description: z.string().optional(),
  publishYear: z.number().optional(),
  price: z.number(),
  salePrice: z.number(),
  imagesIds: z.array(z.string()).optional(),
  authorIds: z.array(z.string()).optional(),
  categoryIds: z.array(z.string()).optional(),
  publisherId: z.string().optional(),
  status: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type Book = z.infer<typeof BookSchema>;

export const BookImageSchema = z.object({
  url: z.string(),
  isPrimary: z.boolean(),
});
export type BookImage = z.infer<typeof BookImageSchema>;

export const BookInventorySchema = z.object({
  bookId: z.string(),
  quantity: z.number(),
  reservedQuantity: z.number().optional(),
});
export type BookInventory = z.infer<typeof BookInventorySchema>;

export const BookDetailSchema = z.object({
  book: BookSchema,
  images: z.array(BookImageSchema),
  inventory: BookInventorySchema,
});
export type BookDetail = z.infer<typeof BookDetailSchema>;

export const BookCreateDTOSchema = z.object({
  title: z.string().min(1, "Title is required").max(255),
  description: z.string().optional(),
  publishYear: z
    .number()
    .int()
    .min(1000)
    .max(new Date().getFullYear())
    .optional(),
  price: z.number().min(0).optional(),
  salePrice: z.number().min(0).optional(),
  publisherId: z.string().uuid().optional(),
  authorIds: z.array(z.string().uuid()).optional(),
  categoryIds: z.array(z.string().uuid()).optional(),
  inventory: z
    .object({
      quantity: z.number().int().min(0).default(0),
    })
    .optional(),
  images: z
    .array(
      z.object({
        uploadToken: z.string(),
      })
    )
    .optional(),
});

export type BookCreateDTO = z.infer<typeof BookCreateDTOSchema>;
export const BookUpdateDTOSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  description: z.string().optional(),
  publishYear: z
    .number()
    .int()
    .min(1000)
    .max(new Date().getFullYear())
    .optional(),
  price: z.number().min(0).optional(),
  salePrice: z.number().min(0).optional(),
  authorIds: z.array(z.string().uuid()).optional(),
  categoryIds: z.array(z.string().uuid()).optional(),
  publisherId: z.string().uuid().optional(),
  status: z.string().optional(),
});

export type BookUpdateDTO = z.infer<typeof BookUpdateDTOSchema>;

export interface BookCondDTO {
  title?: string;
  publisherId?: string;
  authorId?: string;
  categoryId?: string;
  minPrice?: number;
  maxPrice?: number;
  publishYear?: number;
  status?: string;
  createdAt?: {
    gte?: Date;
    lte?: Date;
  };
}
