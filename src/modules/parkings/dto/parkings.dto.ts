import { z } from 'zod';

export const listParkingsQuerySchema = z.object({
  vehicleType: z.enum(['motor', 'mobil']).optional(),
});

export type ListParkingsQueryDto = z.infer<typeof listParkingsQuerySchema>;

export const recommendParkingsQuerySchema = z.object({
  buildingId: z.string().trim().optional(),
  vehicleType: z.enum(['motor', 'mobil']).default('motor'),
  maxAlternatives: z.coerce.number().int().min(0).max(10).default(3),
});

export type RecommendParkingsQueryDto = z.infer<
  typeof recommendParkingsQuerySchema
>;

export const updateOccupancySchema = z.object({
  availableSlots: z.coerce.number().int().min(0),
  occupiedSlots: z.coerce.number().int().min(0),
  status: z.enum(['available', 'warning', 'full', 'offline']).optional(),
  customStatusText: z.string().trim().nullable().optional(),
});

export type UpdateOccupancyDto = z.infer<typeof updateOccupancySchema>;
