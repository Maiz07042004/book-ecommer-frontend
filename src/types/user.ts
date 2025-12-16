import z from "zod";

export enum Gender {
  MALE = "male",
  FEMALE = "female",
  UNKNOWN = "unknown",
}
export enum Role {
  USER = "user",
  ADMIN = "admin",
  SUPPER_ADMIN = "supper_admin",
}
export enum Status {
  ACTIVE = "active",
  INACTIVE = "inactive",
  PENDING = "pending",
  BANNED = "banned",
  DELETED = "deleted",
}

export const UserSchema = z.object({
  id: z.string().uuid("Invalid UUID format"),
  fullName: z.string().min(2).max(255),
  email: z.string().email("Email is invalid").max(255),
  phoneNumber: z.string().min(2).max(20).optional(),
  gender: z.nativeEnum(Gender),
  role: z.nativeEnum(Role),
  status: z.nativeEnum(Status),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export type User = z.infer<typeof UserSchema>;

export type UserDetailDTO = User & {
  addresses: any[]; // Avoid circular dependency import for now, or use loose typing
};

export const UserRegistrationDTOSchema = z.object({
  fullName: z.string().min(2).max(255),
  phoneNumber: z.string().min(2).max(20).optional(),
  email: z.string().email("Email is invalid").max(255).nullable(),
  password: z.string().min(6).max(100),
  gender: z.nativeEnum(Gender).optional(),
});
export type UserRegistrationDTO = z.infer<typeof UserRegistrationDTOSchema>;

export const UserLoginDTOSchema = z.object({
  email: z.string().email("Email is invalid").max(255).nullable(),
  password: z.string().min(6).max(100),
});
export type UserLoginDTO = z.infer<typeof UserLoginDTOSchema>;

export const UserForgotPasswordDTOSchema = z.object({
  email: z.string().email("Email is invalid").max(255),
});
export type UserForgotPasswordDTO = z.infer<typeof UserForgotPasswordDTOSchema>;

export const UserResetPasswordDTOSchema = z.object({
  resetToken: z.string().max(255),
  newPassword: z.string().min(6).max(100),
});
export type UserResetPasswordDTO = z.infer<typeof UserResetPasswordDTOSchema>;

export const UserUpdateDTOSchema = z.object({
  fullName: z.string().min(2).max(255).optional(),
  phoneNumber: z.string().min(2).max(20).optional(),
  password: z.string().min(6).max(100).optional(),
  gender: z.nativeEnum(Gender).optional(),
});
export type UserUpdateDTO = z.infer<typeof UserUpdateDTOSchema>;

export const UserAddressSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  receiverName: z.string().min(2).max(100),
  receiverPhone: z.string().min(10).max(15),
  address: z.string().min(5).max(255),
  city: z.string().min(2).max(100),
  district: z.string().min(2).max(100),
  isDefault: z.boolean().default(false),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type UserAddress = z.infer<typeof UserAddressSchema>;

export const UserAddressCreateDTOSchema = z.object({
  receiverName: z.string().min(2).max(100),
  receiverPhone: z.string().min(10).max(15),
  address: z.string().min(5).max(255),
  city: z.string().min(2).max(100),
  district: z.string().min(2).max(100),
  isDefault: z.boolean().default(false),
});

export type UserAddressCreateDTO = z.infer<typeof UserAddressCreateDTOSchema>;

export const UserAddressUpdateDTOSchema = z.object({
  receiverName: z.string().min(2).max(100).optional(),
  receiverPhone: z.string().min(10).max(15).optional(),
  address: z.string().min(5).max(255).optional(),
  city: z.string().min(2).max(100).optional(),
  district: z.string().min(2).max(100).optional(),
  isDefault: z.boolean().optional(),
});

export type UserAddressUpdateDTO = z.infer<typeof UserAddressUpdateDTOSchema>;

export type UserAddressCondDTO = {
  id?: string;
  userId?: string;
  isDefault?: boolean;
};
