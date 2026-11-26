import { pgEnum } from 'drizzle-orm/pg-core';

export const vehicleTypeEnum = pgEnum('vehicle_type', ['motor', 'mobil']);

export const parkingStatusEnum = pgEnum('parking_status', [
  'available',
  'warning',
  'full',
  'offline',
]);

export const reportStatusEnum = pgEnum('report_status', [
  'sedangDitinjau',
  'ditindaklanjuti',
  'selesai',
]);

export const notificationCategoryEnum = pgEnum('notification_category_type', [
  'parkingReportPending',
  'sensorStatus',
  'campusInfo',
  'parkingReportResolved',
]);

export const busyLevelEnum = pgEnum('busy_level', [
  'padat',
  'menengah',
  'rendah',
]);

export const timeRangeEnum = pgEnum('time_range_filter', ['days7', 'days30']);
