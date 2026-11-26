import { z } from 'zod';

export const activityAnalyticsQuerySchema = z.object({
  vehicleType: z.enum(['motor', 'mobil']).default('motor'),
  timeRange: z.enum(['days7', 'days30']).default('days7'),
});

export type ActivityAnalyticsQueryDto = z.infer<
  typeof activityAnalyticsQuerySchema
>;
