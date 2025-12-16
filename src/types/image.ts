import { z } from "zod";

export const ImageSchema = z.object({
  id: z.string().uuid(),
  url: z.string().url(),
  publicId: z.string(), // Cloudinary public_id
  path: z.string(),
  cloudName: z.string(),
  width: z.number().int().optional(),
  height: z.number().int().optional(),
  size: z.number().int().optional(),
  mimeType: z.string().optional(),
  format: z.string().optional(),
  hash: z.string().optional(),
  status: z.string().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type Image = z.infer<typeof ImageSchema>;

export const ImageCreateDTOSchema = z.object({
  url: z.string().url(),
  publicId: z.string(),
  width: z.number().int().optional(),
  height: z.number().int().optional(),
  format: z.string().optional(),
});

export type ImageCreateDTO = z.infer<typeof ImageCreateDTOSchema>;

export interface ProcessBookImageDTO {
  bookId: string;
  uploadToken: string;
  isPrimary: boolean;
}
