import { z } from 'zod';

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .email('Format email SSO Telkom University tidak valid.'),
  password: z.string().min(1, 'Kata sandi wajib diisi.'),
});

export type LoginDto = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  email: z
    .string()
    .trim()
    .email('Format email tidak valid.'),
  password: z
    .string()
    .min(6, 'Kata sandi minimal 6 karakter.'),
  fullName: z.string().trim().min(2, 'Nama lengkap minimal 2 karakter.'),
  nim: z.string().trim().optional(),
  faculty: z.string().trim().optional().default(''),
  studyProgram: z.string().trim().optional().default(''),
  phoneNumber: z.string().trim().optional().default(''),
});

export type RegisterDto = z.infer<typeof registerSchema>;
