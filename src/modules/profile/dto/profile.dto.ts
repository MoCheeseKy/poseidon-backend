import { z } from 'zod';

export const updateProfileSchema = z.object({
  fullName: z.string().trim().min(1, 'Nama lengkap wajib diisi.'),
  nim: z.string().trim().optional(),
  faculty: z.string().trim().optional(),
  studyProgram: z.string().trim().optional(),
  phoneNumber: z.string().trim().optional(),
});

export type UpdateProfileDto = z.infer<typeof updateProfileSchema>;

export const createVehicleSchema = z.object({
  name: z.string().trim().min(1, 'Merk & tipe kendaraan wajib diisi.'),
  plateNumber: z.string().trim().min(1, 'Nomor polisi wajib diisi.'),
  vehicleType: z.enum(['motor', 'mobil']),
  colorLabel: z.string().trim().optional().default('Hitam'),
  setAsPrimary: z.boolean().optional().default(false),
});

export type CreateVehicleDto = z.infer<typeof createVehicleSchema>;

export const updateVehicleSchema = z.object({
  name: z.string().trim().min(1, 'Merk & tipe kendaraan wajib diisi.').optional(),
  plateNumber: z.string().trim().min(1, 'Nomor polisi wajib diisi.').optional(),
  vehicleType: z.enum(['motor', 'mobil']).optional(),
  colorLabel: z.string().trim().optional(),
  setAsPrimary: z.boolean().optional(),
});

export type UpdateVehicleDto = z.infer<typeof updateVehicleSchema>;

export const updateNotificationPrefsSchema = z.object({
  reportStatusUpdates: z.boolean().optional(),
  parkingFullAlerts: z.boolean().optional(),
  sensorOfflineAlerts: z.boolean().optional(),
  campusTrafficInfo: z.boolean().optional(),
  quietHoursEnabled: z.boolean().optional(),
});

export type UpdateNotificationPrefsDto = z.infer<
  typeof updateNotificationPrefsSchema
>;
