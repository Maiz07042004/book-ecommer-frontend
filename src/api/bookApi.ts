import {
  Author,
  BookCreateDTO,
  BookDetail,
  BookItem,
  BookListParams,
  BookUpdateDTO,
  Category,
  Publisher,
} from "@/types/book";
import axiosClient from "./axiosClient";
interface PaginatedResponse<T> {
  success?: boolean;
  data: T[];
  paging?: {
    page: number;
    limit: number;
    total: number;
  };
}
interface ApiResponse<T> {
  success: boolean;
  data: T;
}
export const bookApi = {
  // List books with filters and pagination
  list: async (
    params: BookListParams = {}
  ): Promise<{
    books: BookItem[];
    paging: { page: number; limit: number; total: number };
  }> => {
    const response = await axiosClient.get<PaginatedResponse<BookItem>>(
      "/books",
      { params }
    );
    return {
      books: response.data.data,
      paging: response.data.paging || { page: 1, limit: 10, total: 0 },
    };
  },

  // Get book detail by ID or slug
  get: async (idOrSlug: string): Promise<BookDetail> => {
    const response = await axiosClient.get<ApiResponse<BookDetail>>(
      `/books/${idOrSlug}`
    );
    return response.data.data;
  },

  // Create book (admin)
  create: async (data: BookCreateDTO): Promise<string> => {
    const response = await axiosClient.post<ApiResponse<string>>(
      "/books",
      data
    );
    return response.data.data;
  },

  // Update book (admin)
  update: async (id: string, data: Partial<BookUpdateDTO>): Promise<string> => {
    const response = await axiosClient.patch<ApiResponse<string>>(
      `/books/${id}`,
      data
    );
    return response.data.data;
  },

  // Delete book (admin)
  delete: async (id: string): Promise<void> => {
    await axiosClient.delete(`/books/${id}`);
  },
};

// Author APIs
export const authorApi = {
  list: async (
    params: { page?: number; limit?: number; name?: string } = {}
  ): Promise<{
    authors: Author[];
    paging: { page: number; limit: number };
  }> => {
    const response = await axiosClient.get<PaginatedResponse<Author>>(
      "/authors",
      { params }
    );
    return {
      authors: response.data.data,
      paging: response.data.paging,
    };
  },

  get: async (id: string): Promise<Author> => {
    const response = await axiosClient.get<ApiResponse<Author>>(
      `/authors/${id}`
    );
    return response.data.data;
  },

  create: async (data: { name: string; bio?: string }): Promise<Author> => {
    const response = await axiosClient.post<ApiResponse<Author>>(
      "/authors",
      data
    );
    return response.data.data;
  },
  getAuthorsByBookId: async (id: string): Promise<Author[]> => {
    const response = await axiosClient.get<ApiResponse<Author[]>>(
      `/books/${id}/authors`
    );
    return response.data.data;
  },
};

// Category APIs
export const categoryApi = {
  list: async (
    params: {
      page?: number;
      limit?: number;
      name?: string;
      parentId?: string;
    } = {}
  ): Promise<{
    categories: Category[];
    paging: { page: number; limit: number };
  }> => {
    const response = await axiosClient.get<PaginatedResponse<Category>>(
      "/categories",
      { params }
    );
    return {
      categories: response.data.data,
      paging: response.data.paging,
    };
  },

  get: async (id: string): Promise<Category> => {
    const response = await axiosClient.get<ApiResponse<Category>>(
      `/categories/${id}`
    );
    return response.data.data;
  },

  create: async (data: {
    name: string;
    parentId?: string;
  }): Promise<Category> => {
    const response = await axiosClient.post<ApiResponse<Category>>(
      "/categories",
      data
    );
    return response.data.data;
  },
  getCategoryByBookId: async (id: string): Promise<Category[]> => {
    const response = await axiosClient.get<ApiResponse<Category[]>>(
      `books/${id}/categories`
    );
    return response.data.data;
  },
};

// Publisher APIs
export const publisherApi = {
  list: async (
    params: { page?: number; limit?: number; name?: string } = {}
  ): Promise<{
    publishers: Publisher[];
    paging: { page: number; limit: number };
  }> => {
    const response = await axiosClient.get<PaginatedResponse<Publisher>>(
      "/publishers",
      { params }
    );
    return {
      publishers: response.data.data,
      paging: response.data.paging,
    };
  },

  get: async (id: string): Promise<Publisher> => {
    const response = await axiosClient.get<ApiResponse<Publisher>>(
      `/publishers/${id}`
    );
    return response.data.data;
  },

  create: async (data: {
    name: string;
    address?: string;
    website?: string;
  }): Promise<Publisher> => {
    const response = await axiosClient.post<ApiResponse<Publisher>>(
      "/publishers",
      data
    );
    return response.data.data;
  },
};

export default bookApi;
