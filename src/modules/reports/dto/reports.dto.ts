import { z } from 'zod';

export const createReportSchema = z.object({
  category: z.string().trim().min(1, 'Kategori kendala wajib dipilih.'),
  title: z.string().trim().optional(),
  parkingLocationId: z.string().trim().optional(),
  locationName: z.string().trim().min(1, 'Lokasi kendala wajib diisi.'),
  specificLocation: z.string().trim().optional(),
  description: z.string().trim().max(250).optional().default(''),
  imageUrl: z.string().trim().optional(),
  attachmentFileName: z.string().trim().optional(),
  attachmentBadge: z.string().trim().optional(),
});

export type CreateReportDto = z.infer<typeof createReportSchema>;

export const updateReportStatusSchema = z.object({
  status: z.enum(['sedangDitinjau', 'ditindaklanjuti', 'selesai']),
  notes: z.string().trim().optional(),
});

export type UpdateReportStatusDto = z.infer<typeof updateReportStatusSchema>;
