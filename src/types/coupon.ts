import { z } from "zod";

export const CouponStatusEnum = z.enum([
  "scheduled",
  "active",
  "inactive",
  "expired",
]);
export type CouponStatus = z.infer<typeof CouponStatusEnum>;

export const DiscountTypeEnum = z.enum(["percentage", "fixed"]);
export type DiscountType = z.infer<typeof DiscountTypeEnum>;

export const CouponSchema = z.object({
  id: z.string().uuid(),
  code: z.string().min(1).max(50),
  description: z.string().max(500).optional().nullable(),
  discountType: DiscountTypeEnum,
  discountValue: z.number().positive(),
  minOrderValue: z.number().min(0).optional().nullable(),
  maxDiscount: z.number().positive().optional().nullable(),
  usageLimit: z.number().int().positive().optional().nullable(),
  usedCount: z.number().int().min(0).default(0),
  perUserLimit: z.number().int().positive().optional().nullable(),
  startDate: z.date(),
  endDate: z.date(),
  status: CouponStatusEnum,
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type Coupon = z.infer<typeof CouponSchema>;

export const CouponCreateDTOSchema = z.object({
  code: z.string().min(1).max(50),
  description: z.string().max(500).optional(),
  discountType: DiscountTypeEnum,
  discountValue: z.number().positive(),
  minOrderValue: z.number().min(0).optional(),
  maxDiscount: z.number().positive().optional(),
  usageLimit: z.number().int().positive().optional(),
  perUserLimit: z.number().int().positive().optional().default(1),
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
});

export type CouponCreateDTO = z.infer<typeof CouponCreateDTOSchema>;

export const CouponUpdateDTOSchema = z.object({
  description: z.string().max(500).optional(),
  discountType: DiscountTypeEnum.optional(),
  discountValue: z.number().positive().optional(),
  minOrderValue: z.number().min(0).optional(),
  maxDiscount: z.number().positive().optional(),
  usageLimit: z.number().int().positive().optional(),
  perUserLimit: z.number().int().positive().optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  status: CouponStatusEnum.optional(),
});

export type CouponUpdateDTO = z.infer<typeof CouponUpdateDTOSchema>;

export interface CouponCondDTO {
  status?: CouponStatus;
  code?: string;
  startDateFrom?: Date;
  startDateTo?: Date;
  minDiscount?: number;
  maxDiscount?: number;
}

export const CouponUsageStatusEnum = z.enum([
  "pending",
  "reserved",
  "used",
  "canceled",
]);
export type CouponUsageStatus = z.infer<typeof CouponUsageStatusEnum>;

export interface CouponUsage {
  id: string;
  couponId: string;
  userId: string;
  orderId?: string | null;
  status: CouponUsageStatus;
  expiredAt: Date;
  usedAt: Date;
  createdAt: Date;
}
